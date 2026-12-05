<?php

namespace App\Enums;

enum OrderStatus: string
{
    case Pending = 'pending';
    case Shipping = 'shipping';
    case Delivered = 'delivered';
    case Cancelled = 'cancelled';

    public function label(): string
    {
        return match ($this) {
            self::Pending => 'قيد المراجعة',
            self::Shipping => 'قيد التوصيل',
            self::Delivered => 'تم التوصيل',
            self::Cancelled => 'ملغي',
        };
    }

    /**
     * Business rules for the order lifecycle:
     * pending -> shipping | cancelled, shipping -> delivered | cancelled.
     */
    public function canTransitionTo(self $next): bool
    {
        if ($this === $next) {
            return false;
        }

        return match ($this) {
            self::Pending => in_array($next, [self::Shipping, self::Cancelled], true),
            self::Shipping => in_array($next, [self::Delivered, self::Cancelled], true),
            self::Delivered, self::Cancelled => false,
        };
    }

    /**
     * Stock is taken from the shelves only once the order is out for delivery.
     */
    public function hasStockDeducted(): bool
    {
        return in_array($this, [self::Shipping, self::Delivered], true);
    }

    public function isFinal(): bool
    {
        return in_array($this, [self::Delivered, self::Cancelled], true);
    }

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_map(fn (self $status) => $status->value, self::cases());
    }
}
