<?php

namespace App\Http\Requests\Product;

use App\Http\Requests\ApiRequest;

class ProductIndexRequest extends ApiRequest
{
    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'brand_id' => ['nullable', 'integer', 'exists:brands,id'],
            'search' => ['nullable', 'string', 'max:100'],
            'min_price' => ['nullable', 'numeric', 'min:0'],
            'max_price' => ['nullable', 'numeric', 'min:0', 'gte:min_price'],
            'sort' => ['nullable', 'string', 'in:price_asc,price_desc,latest'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:50'],
            'page' => ['nullable', 'integer', 'min:1'],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function filters(): array
    {
        return collect($this->validated())
            ->only(['brand_id', 'search', 'min_price', 'max_price', 'sort'])
            ->reject(fn ($value) => $value === null || $value === '')
            ->all();
    }

    public function perPage(): int
    {
        return (int) ($this->validated()['per_page'] ?? 15);
    }
}
