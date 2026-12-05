<?php

namespace App\Services;

use App\Exceptions\BusinessException;
use App\Models\Product;
use App\Services\Support\ImageStorageService;
use App\Support\CacheKey;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\UploadedFile;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Cache;

class ProductService
{
    public function __construct(private readonly ImageStorageService $images) {}

    /**
     * Public storefront listing (cached per filter/page combination).
     *
     * @param  array{brand_id?: int, search?: string, min_price?: float, max_price?: float, sort?: string}  $filters
     * @return LengthAwarePaginator<int, Product>
     */
    public function paginatePublic(array $filters, int $perPage = 15): LengthAwarePaginator
    {
        $page = LengthAwarePaginator::resolveCurrentPage();
        $key = CacheKey::productIndex($filters, $page, $perPage);

        return Cache::remember($key, CacheKey::TTL_CATALOG, function () use ($filters, $perPage): LengthAwarePaginator {
            return $this->applyFilters($this->publicQuery(), $filters)
                ->with('brand')
                ->paginate($perPage);
        });
    }

    public function findActiveBySlug(string $slug): Product
    {
        $key = CacheKey::product($slug);

        return Cache::remember($key, CacheKey::TTL_CATALOG, function () use ($slug): Product {
            /** @var Product $product */
            $product = $this->publicQuery()->with('brand')->where('slug', $slug)->firstOrFail();

            return $product;
        });
    }

    /**
     * Admin listing: includes inactive and out of stock products.
     *
     * @param  array{brand_id?: int, search?: string, is_active?: bool}  $filters
     * @return LengthAwarePaginator<int, Product>
     */
    public function paginateAdmin(array $filters, int $perPage = 15): LengthAwarePaginator
    {
        return $this->applyFilters(Product::query(), $filters)
            ->when(
                array_key_exists('is_active', $filters) && $filters['is_active'] !== null,
                fn (Builder $query) => $query->where('is_active', (bool) $filters['is_active']),
            )
            ->with('brand')
            ->latest()
            ->paginate($perPage);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data, ?UploadedFile $image = null): Product
    {
        if ($image) {
            $data['image'] = $this->images->store($image, 'products');
        }

        /** @var Product $product */
        $product = Product::create($this->fillablePayload($data));

        CacheKey::bump('products');

        return $product->load('brand');
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Product $product, array $data, ?UploadedFile $image = null): Product
    {
        $data['image'] = $this->images->replace($image, $product->image, 'products');

        $product->update($this->fillablePayload($data, $product));

        CacheKey::bump('products');

        return $product->load('brand');
    }

    public function delete(Product $product): void
    {
        if ($product->orderItems()->exists()) {
            throw BusinessException::make(
                'This product is referenced by existing orders. Deactivate it instead of deleting it.',
                409,
            );
        }

        $this->images->delete($product->image);
        $product->delete();

        CacheKey::bump('products');
    }

    /**
     * @return Builder<Product>
     */
    private function publicQuery(): Builder
    {
        return Product::query()->active();
    }

    /**
     * @param  Builder<Product>  $query
     * @param  array<string, mixed>  $filters
     * @return Builder<Product>
     */
    private function applyFilters(Builder $query, array $filters): Builder
    {
        $query
            ->when(
                isset($filters['brand_id']),
                fn (Builder $query) => $query->where('brand_id', $filters['brand_id']),
            )
            ->when(
                filled($filters['search'] ?? null),
                function (Builder $query) use ($filters): void {
                    $like = '%'.str_replace(['%', '_'], ['\%', '\_'], $filters['search']).'%';

                    $query->where(function (Builder $query) use ($like): void {
                        $query->where('name', 'like', $like)
                            ->orWhere('description', 'like', $like);
                    });
                },
            )
            ->when(
                isset($filters['min_price']),
                fn (Builder $query) => $query->where('price', '>=', $filters['min_price']),
            )
            ->when(
                isset($filters['max_price']),
                fn (Builder $query) => $query->where('price', '<=', $filters['max_price']),
            );

        match ($filters['sort'] ?? null) {
            'price_asc' => $query->orderBy('price'),
            'price_desc' => $query->orderByDesc('price'),
            'latest' => $query->latest(),
            default => $query->latest(),
        };

        return $query;
    }

    /**
     * Only the columns a product may be created/updated with (role of a whitelist).
     *
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function fillablePayload(array $data, ?Product $product = null): array
    {
        $payload = [
            'brand_id' => $data['brand_id'] ?? $product?->brand_id,
            'name' => $data['name'] ?? $product?->name,
            'description' => $data['description'] ?? $product?->description,
            'price' => $data['price'] ?? $product?->price,
            'stock' => $data['stock'] ?? $product?->stock,
            'specs' => array_key_exists('specs', $data) ? $data['specs'] : $product?->specs,
            'is_active' => array_key_exists('is_active', $data) ? (bool) $data['is_active'] : ($product?->is_active ?? true),
        ];

        if (array_key_exists('slug', $data) && filled($data['slug'])) {
            $payload['slug'] = $data['slug'];
        }

        if (array_key_exists('image', $data) && filled($data['image'])) {
            $payload['image'] = $data['image'];
        }

        return $payload;
    }
}
