<?php

namespace App\Policies;

use App\Enums\OrderStatus;
use App\Models\Order;
use App\Models\User;

class OrderPolicy
{
    public function view(User $user, Order $order): bool
    {
        return $order->belongsToUser($user) || $user->isAdmin();
    }

    /**
     * Customers may only cancel their own order while it is still pending.
     */
    public function cancel(User $user, Order $order): bool
    {
        return $order->belongsToUser($user) && $order->status === OrderStatus::Pending;
    }

    public function updateStatus(User $user, Order $order): bool
    {
        return $user->isAdmin();
    }
}
