<?php

namespace Tests\Feature;

use App\Models\Brand;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CartTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_cannot_reach_the_cart(): void
    {
        $this->getJson('/api/v1/cart')->assertUnauthorized();

        $this->postJson('/api/v1/cart/items', ['product_id' => 1, 'quantity' => 1])
            ->assertUnauthorized();
    }

    public function test_items_can_be_added_and_are_merged(): void
    {
        $product = $this->product(stock: 10);
        Sanctum::actingAs(User::factory()->create(), ['customer']);

        $this->postJson('/api/v1/cart/items', ['product_id' => $product->id, 'quantity' => 2])
            ->assertOk()
            ->assertJsonPath('data.items.0.quantity', 2)
            ->assertJsonPath('data.total_items', 2)
            ->assertJsonPath('data.total_price', 2000);

        $this->postJson('/api/v1/cart/items', ['product_id' => $product->id, 'quantity' => 1])
            ->assertOk()
            ->assertJsonPath('data.items.0.quantity', 3)
            ->assertJsonCount(1, 'data.items');
    }

    public function test_quantity_cannot_exceed_available_stock(): void
    {
        $product = $this->product(stock: 3);
        Sanctum::actingAs(User::factory()->create(), ['customer']);

        $this->postJson('/api/v1/cart/items', ['product_id' => $product->id, 'quantity' => 4])
            ->assertStatus(422)
            ->assertJsonValidationErrors('quantity');
    }

    public function test_an_item_can_be_updated_and_removed(): void
    {
        $product = $this->product(stock: 10);
        Sanctum::actingAs(User::factory()->create(), ['customer']);

        $itemId = $this->postJson('/api/v1/cart/items', ['product_id' => $product->id, 'quantity' => 1])
            ->json('data.items.0.id');

        $this->putJson('/api/v1/cart/items/'.$itemId, ['quantity' => 5])
            ->assertOk()
            ->assertJsonPath('data.items.0.quantity', 5);

        $this->putJson('/api/v1/cart/items/'.$itemId, ['quantity' => 11])
            ->assertStatus(422);

        $this->deleteJson('/api/v1/cart/items/'.$itemId)
            ->assertOk()
            ->assertJsonCount(0, 'data.items')
            ->assertJsonPath('data.total_price', 0);
    }

    public function test_a_user_cannot_touch_another_users_cart_item(): void
    {
        $product = $this->product(stock: 10);
        Sanctum::actingAs(User::factory()->create(), ['customer']);

        $itemId = $this->postJson('/api/v1/cart/items', ['product_id' => $product->id, 'quantity' => 1])
            ->json('data.items.0.id');

        Sanctum::actingAs(User::factory()->create(), ['customer']);

        $this->putJson('/api/v1/cart/items/'.$itemId, ['quantity' => 2])->assertNotFound();
        $this->deleteJson('/api/v1/cart/items/'.$itemId)->assertNotFound();
    }

    private function product(int $stock): Product
    {
        return Product::factory()->for(Brand::factory())->create([
            'price' => 1000,
            'stock' => $stock,
            'is_active' => true,
        ]);
    }
}
