<?php

namespace App\Services;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

/**
 * Credential handling only.
 *
 * Authentication itself is a first-party cookie session, so the HTTP layer owns
 * logging in (and regenerating the session id) and logging out. No API tokens
 * are issued to the SPA any more.
 */
class AuthService
{
    /**
     * @param  array{name: string, email: string, phone?: string|null, password: string}  $data
     */
    public function register(array $data): User
    {
        return User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'phone' => $data['phone'] ?? null,
            'password' => $data['password'],
            'role' => UserRole::User,
        ]);
    }

    /**
     * @param  array{email: string, password: string}  $data
     */
    public function verifyCredentials(array $data): User
    {
        $user = User::query()->where('email', $data['email'])->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            throw ValidationException::withMessages([
                'email' => [__('auth.failed')],
            ]);
        }

        return $user;
    }
}
