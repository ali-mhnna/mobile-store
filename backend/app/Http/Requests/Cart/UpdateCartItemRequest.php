<?php

namespace App\Http\Requests\Cart;

use App\Http\Requests\ApiRequest;

class UpdateCartItemRequest extends ApiRequest
{
    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'quantity' => ['required', 'integer', 'min:1', 'max:99'],
        ];
    }
}
