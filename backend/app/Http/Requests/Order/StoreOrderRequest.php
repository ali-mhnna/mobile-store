<?php

namespace App\Http\Requests\Order;

use App\Http\Requests\ApiRequest;

class StoreOrderRequest extends ApiRequest
{
    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'full_name' => ['required', 'string', 'max:255'],
            'phone' => ['required', 'string', 'max:20'],
            'city' => ['required', 'string', 'max:100'],
            'address' => ['required', 'string', 'max:500'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }

    /**
     * Defuse HTML/script payloads before they reach the database (XSS awareness).
     */
    protected function prepareForValidation(): void
    {
        $clean = [];

        foreach (['full_name', 'phone', 'city', 'address', 'notes'] as $field) {
            $value = $this->input($field);

            if (is_string($value)) {
                $clean[$field] = trim(strip_tags($value));
            }
        }

        $this->merge($clean);
    }
}
