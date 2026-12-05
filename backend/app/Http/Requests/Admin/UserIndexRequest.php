<?php

namespace App\Http\Requests\Admin;

use App\Enums\UserRole;
use App\Http\Requests\ApiRequest;
use Illuminate\Validation\Rule;

class UserIndexRequest extends ApiRequest
{
    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'search' => ['nullable', 'string', 'max:100'],
            'role' => ['nullable', 'string', Rule::in(array_column(UserRole::cases(), 'value'))],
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
            ->only(['search', 'role'])
            ->reject(fn ($value) => $value === null || $value === '')
            ->all();
    }

    public function perPage(): int
    {
        return (int) ($this->validated()['per_page'] ?? 15);
    }
}
