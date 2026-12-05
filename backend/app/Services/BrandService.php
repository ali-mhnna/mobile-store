<?php

namespace App\Services;

use App\Exceptions\BusinessException;
use App\Models\Brand;
use App\Services\Support\ImageStorageService;
use App\Support\CacheKey;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Cache;

class BrandService
{
    public function __construct(private readonly ImageStorageService $images) {}

    /**
     * @return Collection<int, Brand>
     */
    public function all(): Collection
    {
        return Cache::remember(CacheKey::brands(), CacheKey::TTL_BRANDS, function (): Collection {
            return Brand::query()
                ->withCount('products')
                ->orderBy('name')
                ->get();
        });
    }

    /**
     * @return Collection<int, Brand>
     */
    public function allForAdmin(): Collection
    {
        return Brand::query()->withCount('products')->orderBy('name')->get();
    }

    /**
     * @param  array{name: string, slug?: string|null}  $data
     */
    public function create(array $data, ?UploadedFile $logo = null): Brand
    {
        /** @var Brand $brand */
        $brand = Brand::create([
            'name' => $data['name'],
            'slug' => $data['slug'] ?? null,
            'logo' => $logo ? $this->images->store($logo, 'brands') : null,
        ]);

        $this->flush();

        return $brand->loadCount('products');
    }

    /**
     * @param  array{name?: string, slug?: string|null}  $data
     */
    public function update(Brand $brand, array $data, ?UploadedFile $logo = null): Brand
    {
        $brand->fill([
            'name' => $data['name'] ?? $brand->name,
            'slug' => $data['slug'] ?? $brand->slug,
            'logo' => $this->images->replace($logo, $brand->logo, 'brands'),
        ])->save();

        $this->flush();

        return $brand->loadCount('products');
    }

    public function delete(Brand $brand): void
    {
        if ($brand->products()->whereHas('orderItems')->exists()) {
            throw BusinessException::make(
                'This brand has products referenced by existing orders and cannot be deleted.',
                409,
            );
        }

        $this->images->delete($brand->logo);
        $brand->delete();

        $this->flush();
    }

    private function flush(): void
    {
        CacheKey::bump('brands');
        CacheKey::bump('products');
    }
}
