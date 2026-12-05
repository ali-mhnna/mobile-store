<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Order\StoreOrderRequest;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Services\OrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class OrderController extends Controller
{
    public function __construct(private readonly OrderService $orders) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        return OrderResource::collection($this->orders->paginateForUser($request->user()));
    }

    public function show(Request $request, int $order): OrderResource
    {
        $model = $this->orders->findForUser($request->user(), $order);

        $this->authorize('view', $model);

        return new OrderResource($model);
    }

    public function store(StoreOrderRequest $request): JsonResponse
    {
        $order = $this->orders->createFromCart($request->user(), $request->validated());

        return (new OrderResource($order))->response()->setStatusCode(201);
    }

    public function cancel(Request $request, int $order): OrderResource
    {
        /** @var Order $model */
        $model = $request->user()->orders()->findOrFail($order);

        $this->authorize('cancel', $model);

        return new OrderResource($this->orders->cancelByCustomer($model));
    }
}
