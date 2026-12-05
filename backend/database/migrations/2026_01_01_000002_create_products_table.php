<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('brand_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('description');
            $table->decimal('price', 10, 2);
            $table->unsignedInteger('stock')->default(0);
            $table->string('image')->default('');
            $table->json('specs')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            // Storefront listing hits these columns together (N+1-free, indexed filters).
            $table->index(['is_active', 'brand_id']);
            $table->index(['is_active', 'price']);
            $table->index(['is_active', 'created_at']);
            $table->index(['is_active', 'stock']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
