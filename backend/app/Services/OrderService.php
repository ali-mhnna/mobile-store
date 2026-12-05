<?php

namespace App\Services;

use App\Enums\OrderStatus;
use App\Exceptions\BusinessException;
use App\Models\Cart;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use App\Support\CacheKey;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class OrderService
{
    /**
     * Turns the authenticated user's cart into a pending order.
     *
     * - The product price is frozen into order_items.unit_price.
     * - Stock is NOT deducted here (only when the admin moves the order to `shipping`).
     * - Products are locked so the availability check cannot race with an admin approval.
     *
     * @param  array{full_name: string, phone: string, city: string, address: string, notes?: string|null}  $data
     */
    public function createFromCart(User $user, array $data): Order
    {
        return DB::transaction(function () use ($user, $data): Order {
            $cart = Cart::query()
                ->where('user_id', $user->id)
                ->lockForUpdate()
                ->first();

            if (! $cart) {
                throw BusinessException::make('Your cart is empty.', 422);
            }

            $items = $cart->items()->with('product')->lockForUpdate()->get();

            if ($items->isEmpty()) {
                throw BusinessException::make('Your cart is empty.', 422);
            }

            /** @var Collection<int, Product> $products */
            $products = Product::query()
                ->whereIn('id', $items->pluck('product_id'))
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $total = 0.0;

            foreach ($items as $item) {
                $product = $products->get($item->product_id);

                if (! $product || ! $product->is_active) {
                    throw BusinessException::make(
                        'One of the products in your cart is no longer available.',
                        422,
                        ['cart' => ['Remove the unavailable item and try again.']],
                    );
                }

                if ($product->stock < $item->quantity) {
                    throw BusinessException::make(
                        "Only {$product->stock} unit(s) of {$product->name} are available.",
                        422,
                        ['cart' => ["Not enough stock for {$product->name}."]],
                    );
                }

                $total += (float) $product->price * $item->quantity;
            }

            $order = Order::create([
                'order_number' => $this->nextOrderNumber(),
                'user_id' => $user->id,
                'status' => OrderStatus::Pending,
                'total_amount' => round($total, 2),
                'full_name' => $data['full_name'],
                'phone' => $data['phone'],
                'city' => $data['city'],
                'address' => $data['address'],
                'notes' => $data['notes'] ?? null,
            ]);

            foreach ($items as $item) {
                $order->items()->create([
                    'product_id' => $item->product_id,
                    'quantity' => $item->quantity,
                    // Price freezing: historical orders keep their original price.
                    'unit_price' => $products->get($item->product_id)->price,
                ]);
            }

            $cart->items()->delete();

            return $order->load(['items.product', 'user']);
        });
    }

    /**
     * @return LengthAwarePaginator<int, Order>
     */
    public function paginateForUser(User $user, int $perPage = 10): LengthAwarePaginator
    {
        return Order::query()
            ->where('user_id', $user->id)
            ->withCount('items')
            ->latest()
            ->paginate($perPage);
    }

    public function findForUser(User $user, int $orderId): Order
    {
        /** @var Order $order */
        $order = $user->orders()
            ->with(['items.product', 'user'])
            ->findOrFail($orderId);

        return $order;
    }

    public function cancelByCustomer(Order $order): Order
    {
        return DB::transaction(function () use ($order): Order {
            /** @var Order $locked */
            $locked = Order::query()->lockForUpdate()->findOrFail($order->id);

            if ($locked->status !== OrderStatus::Pending) {
                throw BusinessException::make(
                    'This order can no longer be cancelled because it is already '.$locked->status->label().'.',
                    422,
                );
            }

            $locked->update(['status' => OrderStatus::Cancelled]);

            return $locked->load(['items.product', 'user']);
        });
    }

    /**
     * @return LengthAwarePaginator<int, Order>
     */
    public function paginateAll(?string $status = null, int $perPage = 15): LengthAwarePaginator
    {
        return Order::query()
            ->when($status, fn ($query, $status) => $query->where('status', $status))
            ->with(['user', 'items'])
            ->latest()
            ->paginate($perPage);
    }

    public function find(int $orderId): Order
    {
        /** @var Order $order */
        $order = Order::query()->with(['items.product', 'user'])->findOrFail($orderId);

        return $order;
    }

    /**
     * Admin status transition, including stock deduction/restoration.
     *
     * pending -> shipping  : deduct stock (validated, 422 when insufficient)
     * shipping -> cancelled : restore the deducted quantities
     * pending -> cancelled  : nothing to restore
     * shipping -> delivered : nothing to change
     */
    public function updateStatus(Order $order, OrderStatus $next): Order
    {
        $updated = DB::transaction(function () use ($order, $next): Order {
            /** @var Order $locked */
            $locked = Order::query()
                ->with('items')
                ->lockForUpdate()
                ->findOrFail($order->id);

            $current = $locked->status;

            if (! $current->canTransitionTo($next)) {
                throw BusinessException::make(
                    "Order status cannot change from {$current->value} to {$next->value}.",
                    422,
                    ['status' => ["Invalid transition from {$current->value} to {$next->value}."]],
                );
            }

            if ($next === OrderStatus::Shipping) {
                $this->deductStock($locked);
            }

            if ($next === OrderStatus::Cancelled && $current->hasStockDeducted()) {
                $this->restoreStock($locked);
            }

            $locked->update(['status' => $next]);

            return $locked->load(['items.product', 'user']);
        });

        // Stock display changed: invalidate catalog caches.
        CacheKey::bump('products');

        return $updated;
    }

    private function deductStock(Order $order): void
    {
        /** @var Collection<int, Product> $products */
        $products = Product::query()
            ->whereIn('id', $order->items->pluck('product_id'))
            ->lockForUpdate()
            ->get()
            ->keyBy('id');

        $errors = [];

        foreach ($order->items as $item) {
            $product = $products->get($item->product_id);

            if (! $product) {
                throw BusinessException::make('A product in this order no longer exists.', 422);
            }

            if ($product->stock < $item->quantity) {
                $errors['stock'][] = "Not enough stock for {$product->name}: requested {$item->quantity}, available {$product->stock}.";
            }
        }

        if ($errors !== []) {
            throw BusinessException::make('Insufficient stock to approve this order.', 422, $errors);
        }

        foreach ($order->items as $item) {
            $products->get($item->product_id)->decrement('stock', $item->quantity);
        }
    }

    private function restoreStock(Order $order): void
    {
        /** @var Collection<int, Product> $products */
        $products = Product::query()
            ->whereIn('id', $order->items->pluck('product_id'))
            ->lockForUpdate()
            ->get()
            ->keyBy('id');

        foreach ($order->items as $item) {
            $products->get($item->product_id)?->increment('stock', $item->quantity);
        }
    }

    /**
     * Human readable, per-year sequential number: ORD-2026-0001.
     */
    private function nextOrderNumber(): string
    {
        $prefix = 'ORD-'.now()->year;
        $sequence = Order::query()->where('order_number', 'like', $prefix.'-%')->count() + 1;

        do {
            $number = sprintf('%s-%04d', $prefix, $sequence++);
        } while (Order::query()->where('order_number', $number)->exists());

        return $number;
    }
}
