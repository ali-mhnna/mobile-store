<?php

namespace App\Services;

use App\Exceptions\BusinessException;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Facades\DB;

class CartService
{
    public function forUser(User $user): Cart
    {
        $cart = Cart::query()->firstOrCreate(['user_id' => $user->id]);

        return $this->present($cart);
    }

    public function addItem(User $user, int $productId, int $quantity): Cart
    {
        DB::transaction(function () use ($user, $productId, $quantity): void {
            $product = Product::query()->whereKey($productId)->lockForUpdate()->first();

            if (! $product || ! $product->is_active) {
                throw BusinessException::make(
                    'This product is not available.',
                    422,
                    ['product_id' => ['This product is not available.']],
                );
            }

            $cart = Cart::query()->firstOrCreate(['user_id' => $user->id]);

            $item = $cart->items()
                ->where('product_id', $product->id)
                ->lockForUpdate()
                ->first();

            $requested = ($item?->quantity ?? 0) + $quantity;

            $this->assertStock($product, $requested);

            if ($item) {
                $item->update(['quantity' => $requested]);
            } else {
                $cart->items()->create([
                    'product_id' => $product->id,
                    'quantity' => $requested,
                ]);
            }
        });

        return $this->forUser($user);
    }

    public function updateItem(User $user, int $itemId, int $quantity): Cart
    {
        DB::transaction(function () use ($user, $itemId, $quantity): void {
            $item = $this->findItem($user, $itemId);

            $product = Product::query()->whereKey($item->product_id)->lockForUpdate()->first();

            if (! $product || ! $product->is_active) {
                throw BusinessException::make(
                    'This product is not available.',
                    422,
                    ['quantity' => ['This product is not available.']],
                );
            }

            $this->assertStock($product, $quantity);

            $item->update(['quantity' => $quantity]);
        });

        return $this->forUser($user);
    }

    public function removeItem(User $user, int $itemId): Cart
    {
        $this->findItem($user, $itemId)->delete();

        return $this->forUser($user);
    }

    private function findItem(User $user, int $itemId): CartItem
    {
        $cart = Cart::query()->where('user_id', $user->id)->first();

        if (! $cart) {
            throw (new ModelNotFoundException)->setModel(CartItem::class, [$itemId]);
        }

        /** @var CartItem $item */
        $item = $cart->items()->findOrFail($itemId);

        return $item;
    }

    private function assertStock(Product $product, int $quantity): void
    {
        if ($quantity < 1) {
            throw BusinessException::make('Quantity must be at least 1.', 422, [
                'quantity' => ['Quantity must be at least 1.'],
            ]);
        }

        if ($quantity > $product->stock) {
            throw BusinessException::make(
                "Only {$product->stock} unit(s) of {$product->name} are available.",
                422,
                ['quantity' => ["Only {$product->stock} unit(s) are available."]],
            );
        }
    }

    /**
     * Eager loads everything the cart resource needs (avoids N+1).
     */
    private function present(Cart $cart): Cart
    {
        return $cart->load([
            'items' => fn ($query) => $query->orderBy('id'),
            'items.product.brand',
        ]);
    }
}
