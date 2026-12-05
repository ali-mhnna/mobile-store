<?php

namespace App\Support;

use Illuminate\Support\Facades\Cache;

/**
 * Namespaced, version-based cache keys.
 *
 * Every write to a cached aggregate bumps the namespace version, so stale
 * entries are simply never read again (no need to know individual keys, and
 * it works with cache stores that do not support tags).
 */
final class CacheKey
{
    public const TTL_CATALOG = 600;      // seconds

    public const TTL_BRANDS = 3600;      // seconds

    public static function version(string $namespace): int
    {
        return (int) Cache::rememberForever(self::versionKey($namespace), fn () => 1);
    }

    public static function bump(string $namespace): void
    {
        Cache::forever(self::versionKey($namespace), self::version($namespace) + 1);
    }

    public static function brands(): string
    {
        return 'brands:all:v'.self::version('brands');
    }

    public static function product(string $slug): string
    {
        return 'products:show:'.$slug.':v'.self::version('products');
    }

    /**
     * @param  array<string, mixed>  $filters
     */
    public static function productIndex(array $filters, int $page, int $perPage): string
    {
        ksort($filters);

        return 'products:index:v'.self::version('products').':'.md5(json_encode([$filters, $page, $perPage]));
    }

    private static function versionKey(string $namespace): string
    {
        return 'cache_version:'.$namespace;
    }
}
