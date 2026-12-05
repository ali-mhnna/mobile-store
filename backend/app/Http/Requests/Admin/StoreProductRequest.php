<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\ApiRequest;
use Illuminate\Validation\Rule;

class StoreProductRequest extends ApiRequest
{
    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'brand_id' => ['required', 'integer', 'exists:brands,id'],
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', 'alpha_dash', Rule::unique('products', 'slug')],
            'description' => ['required', 'string', 'max:5000'],
            'price' => ['required', 'numeric', 'min:0', 'max:99999999'],
            'stock' => ['required', 'integer', 'min:0', 'max:1000000'],
            'image' => ['required', 'image', 'mimes:jpeg,jpg,png,webp', 'max:4096'],
            'specs' => ['nullable', 'array'],
            'specs.*' => ['nullable', 'string', 'max:100'],
            'is_active' => ['nullable', 'boolean'],
        ];
    }

    /**
     * Accept `specs` as a JSON string (multipart/form-data) as well as a real array.
     */
    protected function prepareForValidation(): void
    {
        $this->decodeJsonField('specs', 'array');
        $this->normalizeBoolean('is_active');
        $this->sanitizeText(['name', 'description']);
    }

    private function decodeJsonField(string $field, string $expectedType): void
    {
        $value = $this->input($field);

        if (! is_string($value) || $value === '') {
            return;
        }

        $decoded = json_decode($value, true);

        if (json_last_error() === JSON_ERROR_NONE && gettype($decoded) === $expectedType) {
            $this->merge([$field => $decoded]);
        }
    }

    private function normalizeBoolean(string $field): void
    {
        if (! $this->has($field)) {
            return;
        }

        $this->merge([
            $field => filter_var($this->input($field), FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE) ?? true,
        ]);
    }

    /**
     * @param  list<string>  $fields
     */
    private function sanitizeText(array $fields): void
    {
        $clean = [];

        foreach ($fields as $field) {
            $value = $this->input($field);

            if (is_string($value)) {
                $clean[$field] = trim(strip_tags($value));
            }
        }

        $this->merge($clean);
    }
}
