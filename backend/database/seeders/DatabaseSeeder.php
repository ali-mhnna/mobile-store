<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\Brand;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Demo data for local development / frontend integration.
     * Admin:  admin@mobistore.test  / password
     * Customer: customer@mobistore.test / password
     */
    public function run(): void
    {
        User::factory()->create([
            'name' => 'Store Admin',
            'email' => 'admin@mobistore.test',
            'phone' => '01000000000',
            'password' => 'password',
            'role' => UserRole::Admin,
        ]);

        User::factory()->create([
            'name' => 'Demo Customer',
            'email' => 'customer@mobistore.test',
            'phone' => '01111111111',
            'password' => 'password',
            'role' => UserRole::User,
        ]);

        $catalog = [
            'Apple' => [
                ['iPhone 15 Pro Max 256GB Natural Titanium', 54999, 12, ['ram' => '8GB', 'storage' => '256GB', 'color' => 'Natural Titanium', 'screen' => '6.7 inch', 'camera' => '48MP', 'battery' => '4441 mAh']],
                ['iPhone 15 128GB Black', 38999, 20, ['ram' => '6GB', 'storage' => '128GB', 'color' => 'Black', 'screen' => '6.1 inch', 'camera' => '48MP', 'battery' => '3349 mAh']],
                ['iPhone 14 128GB Blue', 31999, 8, ['ram' => '6GB', 'storage' => '128GB', 'color' => 'Blue', 'screen' => '6.1 inch', 'camera' => '12MP', 'battery' => '3279 mAh']],
            ],
            'Samsung' => [
                ['Galaxy S24 Ultra 512GB Titanium Gray', 51999, 10, ['ram' => '12GB', 'storage' => '512GB', 'color' => 'Titanium Gray', 'screen' => '6.8 inch', 'camera' => '200MP', 'battery' => '5000 mAh']],
                ['Galaxy S24 256GB Onyx Black', 34999, 15, ['ram' => '8GB', 'storage' => '256GB', 'color' => 'Onyx Black', 'screen' => '6.2 inch', 'camera' => '50MP', 'battery' => '4000 mAh']],
                ['Galaxy A55 256GB Awesome Navy', 15999, 30, ['ram' => '8GB', 'storage' => '256GB', 'color' => 'Awesome Navy', 'screen' => '6.6 inch', 'camera' => '50MP', 'battery' => '5000 mAh']],
            ],
            'Xiaomi' => [
                ['Xiaomi 14 512GB Black', 29999, 18, ['ram' => '12GB', 'storage' => '512GB', 'color' => 'Black', 'screen' => '6.36 inch', 'camera' => '50MP', 'battery' => '4610 mAh']],
                ['Redmi Note 13 Pro 256GB Midnight Black', 11999, 25, ['ram' => '8GB', 'storage' => '256GB', 'color' => 'Midnight Black', 'screen' => '6.67 inch', 'camera' => '200MP', 'battery' => '5100 mAh']],
                ['Poco X6 Pro 512GB Yellow', 13999, 4, ['ram' => '12GB', 'storage' => '512GB', 'color' => 'Yellow', 'screen' => '6.67 inch', 'camera' => '64MP', 'battery' => '5000 mAh']],
            ],
        ];

        foreach ($catalog as $brandName => $phones) {
            $brand = Brand::create([
                'name' => $brandName,
                'slug' => strtolower($brandName),
            ]);

            foreach ($phones as [$name, $price, $stock, $specs]) {
                Product::create([
                    'brand_id' => $brand->id,
                    'name' => $name,
                    'description' => $name.' — brand new, sealed box with full warranty.',
                    'price' => $price,
                    'stock' => $stock,
                    'image' => '',
                    'specs' => $specs,
                    'is_active' => true,
                ]);
            }
        }
    }
}
