<?php

namespace App\Services;

use App\Enums\UserRole;
use App\Exceptions\BusinessException;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class UserService
{
    /**
     * @param  array{search?: string|null, role?: string|null}  $filters
     */
    public function paginate(array $filters, int $perPage = 15): LengthAwarePaginator
    {
        return User::query()
            ->withCount('orders')
            ->when($filters['search'] ?? null, function ($query, string $search): void {
                $like = '%'.$search.'%';

                $query->where(function ($query) use ($like): void {
                    $query->where('name', 'like', $like)
                        ->orWhere('email', 'like', $like)
                        ->orWhere('phone', 'like', $like);
                });
            })
            ->when($filters['role'] ?? null, function ($query, string $role): void {
                $query->where('role', $role);
            })
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate($perPage);
    }

    public function updateRole(User $user, UserRole $role, User $actor): User
    {
        if ($user->is($actor) && $role !== UserRole::Admin) {
            throw BusinessException::make('You cannot remove your own admin role.', 409);
        }

        $user->update(['role' => $role]);

        return $user->loadCount('orders');
    }

    public function delete(User $user, User $actor): void
    {
        if ($user->is($actor)) {
            throw BusinessException::make('You cannot delete your own account.', 409);
        }

        // Orders cascade with the account, so deleting a buyer would erase their
        // purchase history and the store's revenue records.
        if ($user->orders()->exists()) {
            throw BusinessException::make(
                'This customer has placed orders, so the account cannot be deleted.',
                409,
            );
        }

        $user->delete();
    }
}
