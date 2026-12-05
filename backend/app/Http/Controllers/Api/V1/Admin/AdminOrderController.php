<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateOrderStatusRequest;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Services\OrderService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class AdminOrderController extends Controller
{
    public function __construct(private readonly OrderService $orders) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $request->validate([
            'status' => ['nullable', 'string', 'in:'.implode(',', OrderStatus::values())],
        ]);

        return OrderResource::collection(
            $this->orders->paginateAll($request->query('status'))
        );
    }

    public function show(Order $order): OrderResource
    {
        $this->authorize('updateStatus', $order);

        return new OrderResource($this->orders->find($order->id));
    }

    public function updateStatus(UpdateOrderStatusRequest $request, Order $order): OrderResource
    {
        $this->authorize('updateStatus', $order);

        return new OrderResource(
            $this->orders->updateStatus($order, OrderStatus::from($request->validated()['status']))
        );
    }
}
