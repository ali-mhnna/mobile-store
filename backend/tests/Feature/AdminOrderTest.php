<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\Brand;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminOrderTest extends TestCase
{
    use RefreshDatabase;

    public function test_customers_and_guests_cannot_reach_the_admin_api(): void
    {
        $this->getJson('/api/v1/admin/stats')->assertUnauthorized();

        Sanctum::actingAs(User::factory()->create(), ['customer']);
        $this->getJson('/api/v1/admin/stats')->assertForbidden();

        // Even a valid "admin" ability must come with the admin role.
        Sanctum::actingAs(User::factory()->create(['role' => UserRole::User]), ['admin']);
        $this->getJson('/api/v1/admin/stats')->assertForbidden();
    }

    public function test_moving_an_order_to_shipping_deducts_stock(): void
    {
        [$order, $product] = $this->placeOrder(quantity: 2, stock: 10);

        $this->asAdmin();

        $this->patchJson("/api/v1/admin/orders/{$order->id}/status", ['status' => 'shipping'])
            ->assertOk()
            ->assertJsonPath('data.status', 'shipping');

        $this->assertSame(8, $product->refresh()->stock);
    }

    public function test_approval_is_rejected_when_stock_is_insufficient(): void
    {
        [$order, $product] = $this->placeOrder(quantity: 3, stock: 10);

        // Someone bought the last units before the admin approved the order.
        $product->update(['stock' => 1]);

        $this->asAdmin();

        $this->patchJson("/api/v1/admin/orders/{$order->id}/status", ['status' => 'shipping'])
            ->assertStatus(422)
            ->assertJsonPath('message', 'Insufficient stock to approve this order.');

        $this->assertSame('pending', $order->refresh()->status->value);
        $this->assertSame(1, $product->refresh()->stock);
    }

    public function test_cancelling_a_shipping_order_restores_stock(): void
    {
        [$order, $product] = $this->placeOrder(quantity: 2, stock: 10);

        $this->asAdmin();

        $this->patchJson("/api/v1/admin/orders/{$order->id}/status", ['status' => 'shipping'])->assertOk();
        $this->assertSame(8, $product->refresh()->stock);

        $this->patchJson("/api/v1/admin/orders/{$order->id}/status", ['status' => 'cancelled'])->assertOk();

        $this->assertSame(10, $product->refresh()->stock);
    }

    public function test_cancelling_a_pending_order_does_not_touch_stock(): void
    {
        [$order, $product] = $this->placeOrder(quantity: 2, stock: 10);

        $this->asAdmin();

        $this->patchJson("/api/v1/admin/orders/{$order->id}/status", ['status' => 'cancelled'])->assertOk();

        $this->assertSame(10, $product->refresh()->stock);
    }

    public function test_invalid_status_transitions_are_rejected(): void
    {
        [$order] = $this->placeOrder();

        $this->asAdmin();

        $this->patchJson("/api/v1/admin/orders/{$order->id}/status", ['status' => 'delivered'])
            ->assertStatus(422)
            ->assertJsonPath('message', 'Order status cannot change from pending to delivered.');

        $this->patchJson("/api/v1/admin/orders/{$order->id}/status", ['status' => 'shipping'])->assertOk();
        $this->patchJson("/api/v1/admin/orders/{$order->id}/status", ['status' => 'delivered'])->assertOk();

        // Delivered is final.
        $this->patchJson("/api/v1/admin/orders/{$order->id}/status", ['status' => 'cancelled'])
            ->assertStatus(422);
    }

    public function test_dashboard_stats_report_delivered_revenue_and_pending_orders(): void
    {
        [$order] = $this->placeOrder(quantity: 2);

        $this->asAdmin();

        $this->patchJson("/api/v1/admin/orders/{$order->id}/status", ['status' => 'shipping'])->assertOk();
        $this->patchJson("/api/v1/admin/orders/{$order->id}/status", ['status' => 'delivered'])->assertOk();

        $response = $this->getJson('/api/v1/admin/stats')->assertOk();

        $this->assertEquals(2000, $response->json('data.total_revenue'));
        $this->assertSame(1, $response->json('data.total_orders'));
        $this->assertSame(1, $response->json('data.delivered_orders'));
        $this->assertSame(0, $response->json('data.pending_orders'));
    }

    public function test_admin_orders_can_be_filtered_by_status(): void
    {
        $this->placeOrder();
        $this->asAdmin();

        $this->getJson('/api/v1/admin/orders?status=pending')->assertOk()->assertJsonCount(1, 'data');
        $this->getJson('/api/v1/admin/orders?status=delivered')->assertOk()->assertJsonCount(0, 'data');
    }

    /**
     * @return array{0: Order, 1: Product}
     */
    private function placeOrder(int $quantity = 1, int $stock = 10): array
    {
        $product = Product::factory()->for(Brand::factory())->create([
            'price' => 1000,
            'stock' => $stock,
            'is_active' => true,
        ]);

        Sanctum::actingAs(User::factory()->create(), ['customer']);

        $this->postJson('/api/v1/cart/items', [
            'product_id' => $product->id,
            'quantity' => $quantity,
        ])->assertOk();

        $orderId = $this->postJson('/api/v1/orders', [
            'full_name' => 'Ali Hassan',
            'phone' => '01000000000',
            'city' => 'Cairo',
            'address' => '5 El Nasr Street',
        ])->assertCreated()->json('data.id');

        return [Order::query()->findOrFail($orderId), $product];
    }

    private function asAdmin(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => UserRole::Admin]), ['admin']);
    }
}
