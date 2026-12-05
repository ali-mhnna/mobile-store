<?php

namespace App\Services;

use App\Enums\OrderStatus;
use App\Http\Resources\ProductResource;
use App\Models\Order;
use App\Models\Product;

class AdminStatsService
{
    private const LOW_STOCK_THRESHOLD = 5;

    /**
     * @return array<string, mixed>
     */
    public function summary(): array
    {
        $revenue = (float) Order::query()
            ->where('status', OrderStatus::Delivered)
            ->sum('total_amount');

        $countsByStatus = Order::query()
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $lowStock = Product::query()
            ->active()
            ->lowStock(self::LOW_STOCK_THRESHOLD)
            ->with('brand')
            ->orderBy('stock')
            ->limit(10)
            ->get();

        return [
            'total_revenue' => round($revenue, 2),
            'total_orders' => (int) $countsByStatus->sum(),
            'pending_orders' => (int) ($countsByStatus[OrderStatus::Pending->value] ?? 0),
            'shipping_orders' => (int) ($countsByStatus[OrderStatus::Shipping->value] ?? 0),
            'delivered_orders' => (int) ($countsByStatus[OrderStatus::Delivered->value] ?? 0),
            'cancelled_orders' => (int) ($countsByStatus[OrderStatus::Cancelled->value] ?? 0),
            'low_stock_threshold' => self::LOW_STOCK_THRESHOLD,
            'low_stock_products' => ProductResource::collection($lowStock),
        ];
    }
}
