<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

abstract class ApiRequest extends FormRequest
{
    /**
     * Authorization is handled by middleware, route scoping and policies.
     */
    public function authorize(): bool
    {
        return true;
    }
}
