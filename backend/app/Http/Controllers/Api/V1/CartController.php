<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Cart\AddCartItemRequest;
use App\Http\Requests\Cart\UpdateCartItemRequest;
use App\Http\Resources\CartResource;
use App\Services\CartService;
use Illuminate\Http\Request;

class CartController extends Controller
{
    public function __construct(private readonly CartService $carts) {}

    public function show(Request $request): CartResource
    {
        return new CartResource($this->carts->forUser($request->user()));
    }

    public function storeItem(AddCartItemRequest $request): CartResource
    {
        $validated = $request->validated();

        return new CartResource(
            $this->carts->addItem($request->user(), (int) $validated['product_id'], (int) $validated['quantity'])
        );
    }

    public function updateItem(UpdateCartItemRequest $request, int $item): CartResource
    {
        return new CartResource(
            $this->carts->updateItem($request->user(), $item, (int) $request->validated()['quantity'])
        );
    }

    public function destroyItem(Request $request, int $item): CartResource
    {
        return new CartResource($this->carts->removeItem($request->user(), $item));
    }
}
