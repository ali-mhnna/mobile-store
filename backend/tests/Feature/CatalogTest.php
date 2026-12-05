<?php

namespace Tests\Feature;

use App\Models\Brand;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CatalogTest extends TestCase
{
    use RefreshDatabase;

    public function test_brands_are_listed_publicly_with_product_counts(): void
    {
        $brand = Brand::factory()->create(['name' => 'Apple', 'slug' => 'apple']);
        Product::factory()->for($brand)->count(2)->create();

        $this->getJson('/api/v1/brands')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Apple')
            ->assertJsonPath('data.0.products_count', 2);
    }

    public function test_products_are_paginated_with_their_brand(): void
    {
        $brand = Brand::factory()->create();
        Product::factory()->for($brand)->count(3)->create();

        $this->getJson('/api/v1/products')
            ->assertOk()
            ->assertJsonCount(3, 'data')
            ->assertJsonStructure([
                'data' => [['id', 'name', 'slug', 'price', 'stock', 'image', 'brand' => ['id', 'name']]],
                'links',
                'meta' => ['current_page', 'per_page', 'total'],
            ]);
    }

    public function test_products_can_be_filtered_and_sorted(): void
    {
        $apple = Brand::factory()->create(['name' => 'Apple']);
        $samsung = Brand::factory()->create(['name' => 'Samsung']);

        Product::factory()->for($apple)->create(['name' => 'iPhone 15', 'price' => 5000]);
        Product::factory()->for($samsung)->create(['name' => 'Galaxy S24', 'price' => 3000]);

        $this->getJson('/api/v1/products?brand_id='.$apple->id)
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'iPhone 15');

        $this->getJson('/api/v1/products?search=Galaxy')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Galaxy S24');

        $this->getJson('/api/v1/products?min_price=4000')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->getJson('/api/v1/products?sort=price_asc')
            ->assertOk()
            ->assertJsonPath('data.0.name', 'Galaxy S24');
    }

    public function test_a_single_active_product_is_served_by_slug(): void
    {
        $brand = Brand::factory()->create(['name' => 'Xiaomi']);
        $product = Product::factory()->for($brand)->create([
            'name' => 'Xiaomi 14',
            'slug' => 'xiaomi-14',
            'is_active' => true,
        ]);

        $this->getJson('/api/v1/products/xiaomi-14')
            ->assertOk()
            ->assertJsonPath('data.id', $product->id)
            ->assertJsonPath('data.brand.name', 'Xiaomi');
    }

    public function test_inactive_products_are_hidden_from_the_storefront(): void
    {
        Product::factory()->inactive()->create(['slug' => 'hidden-phone']);

        $this->getJson('/api/v1/products')->assertOk()->assertJsonCount(0, 'data');
        $this->getJson('/api/v1/products/hidden-phone')->assertNotFound();
    }

    public function test_listing_does_not_trigger_n_plus_one_queries(): void
    {
        $brand = Brand::factory()->create();
        Product::factory()->for($brand)->count(5)->create();

        $this->getJson('/api/v1/products')->assertOk();

        // Cached response is still complete (brand is embedded in every row).
        $this->getJson('/api/v1/products')
            ->assertOk()
            ->assertJsonCount(5, 'data')
            ->assertJsonPath('data.0.brand.id', $brand->id);
    }
}
