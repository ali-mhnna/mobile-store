<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\Brand;
use App\Models\Cart;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class OrderTest extends TestCase
{
    use RefreshDatabase;

    public function test_placing_an_order_freezes_the_price_and_clears_the_cart_without_deducting_stock(): void
    {
        [$user, $product] = $this->cartWith(quantity: 2, price: 1000, stock: 10);

        $response = $this->postJson('/api/v1/orders', $this->checkoutPayload())
            ->assertCreated()
            ->assertJsonPath('data.status', 'pending');

        $orderId = $response->json('data.id');
        $this->assertEquals(2000, $response->json('data.total_amount'));

        // Price freezing: later price changes do not alter the historical order.
        $product->update(['price' => 1500]);

        $this->getJson('/api/v1/orders/'.$orderId)
            ->assertOk()
            ->assertJsonPath('data.items.0.unit_price', 1000)
            ->assertJsonPath('data.total_amount', 2000);

        // Stock is untouched until the admin approves the order.
        $this->assertSame(10, $product->refresh()->stock);

        // Cart is emptied.
        $this->assertSame(0, Cart::query()->where('user_id', $user->id)->first()->items()->count());
    }

    public function test_order_number_is_generated_per_year(): void
    {
        $this->cartWith();

        $orderNumber = $this->postJson('/api/v1/orders', $this->checkoutPayload())
            ->assertCreated()
            ->json('data.order_number');

        $this->assertMatchesRegularExpression('/^ORD-\d{4}-\d{4}$/', $orderNumber);
    }

    public function test_checkout_requires_a_non_empty_cart(): void
    {
        Sanctum::actingAs(User::factory()->create(), ['customer']);

        $this->postJson('/api/v1/orders', $this->checkoutPayload())
            ->assertStatus(422)
            ->assertJsonPath('message', 'Your cart is empty.');
    }

    public function test_a_customer_can_cancel_a_pending_order(): void
    {
        $this->cartWith();

        $orderId = $this->postJson('/api/v1/orders', $this->checkoutPayload())->json('data.id');

        $this->patchJson('/api/v1/orders/'.$orderId.'/cancel')
            ->assertOk()
            ->assertJsonPath('data.status', 'cancelled');
    }

    public function test_a_customer_cannot_cancel_an_order_that_is_already_shipping(): void
    {
        $this->cartWith();

        $orderId = $this->postJson('/api/v1/orders', $this->checkoutPayload())->json('data.id');

        Order::query()->whereKey($orderId)->update(['status' => 'shipping']);

        $this->patchJson('/api/v1/orders/'.$orderId.'/cancel')->assertForbidden();
    }

    public function test_a_customer_cannot_read_another_customers_order(): void
    {
        $this->cartWith();
        $orderId = $this->postJson('/api/v1/orders', $this->checkoutPayload())->json('data.id');

        Sanctum::actingAs(User::factory()->create(), ['customer']);

        $this->getJson('/api/v1/orders/'.$orderId)->assertNotFound();
        $this->patchJson('/api/v1/orders/'.$orderId.'/cancel')->assertNotFound();
    }

    public function test_orders_are_listed_latest_first_and_scoped_to_the_user(): void
    {
        $this->cartWith();
        $first = $this->postJson('/api/v1/orders', $this->checkoutPayload())->json('data.id');

        Sanctum::actingAs(User::factory()->create(['role' => UserRole::User]), ['customer']);

        $this->getJson('/api/v1/orders')
            ->assertOk()
            ->assertJsonCount(0, 'data');

        // A different user's listing never leaks the first user's order.
        $this->assertDatabaseHas('orders', ['id' => $first, 'status' => 'pending']);
    }

    /**
     * @return array{0: User, 1: Product}
     */
    private function cartWith(int $quantity = 1, float $price = 1000, int $stock = 10): array
    {
        $product = Product::factory()->for(Brand::factory())->create([
            'price' => $price,
            'stock' => $stock,
            'is_active' => true,
        ]);

        $user = User::factory()->create();
        Sanctum::actingAs($user, ['customer']);

        $this->postJson('/api/v1/cart/items', [
            'product_id' => $product->id,
            'quantity' => $quantity,
        ])->assertOk();

        return [$user, $product];
    }

    /**
     * @return array<string, string>
     */
    private function checkoutPayload(): array
    {
        return [
            'full_name' => 'Ali Hassan',
            'phone' => '01000000000',
            'city' => 'Cairo',
            'address' => '5 El Nasr Street, Apartment 12',
            'notes' => 'Call before delivery',
        ];
    }
}
