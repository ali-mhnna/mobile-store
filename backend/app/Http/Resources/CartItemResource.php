<?php

namespace App\Http\Resources;

use App\Models\CartItem;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin CartItem
 */
class CartItemResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'product_id' => $this->product_id,
            'quantity' => (int) $this->quantity,
            'unit_price' => $this->product ? (float) $this->product->price : 0.0,
            'subtotal' => $this->product
                ? round((float) $this->product->price * $this->quantity, 2)
                : 0.0,
            'product' => new ProductResource($this->whenLoaded('product')),
        ];
    }
}
