<?php

namespace App\Providers;

use App\Models\Brand;
use App\Models\Product;
use App\Support\CacheKey;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        $this->configureRateLimiting();
        $this->configureCacheInvalidation();

        // Surface N+1 queries as an exception during development.
        Model::preventLazyLoading(! $this->app->isProduction() && ! $this->app->runningUnitTests());
    }

    private function configureRateLimiting(): void
    {
        RateLimiter::for('api', fn (Request $request) => Limit::perMinute(60)
            ->by($request->user()?->id ?: $request->ip()));

        RateLimiter::for('login', fn (Request $request) => Limit::perMinute(5)
            ->by(Str::lower((string) $request->input('email')).'|'.$request->ip()));

    }

    private function configureCacheInvalidation(): void
    {
        Product::saved(fn () => CacheKey::bump('products'));
        Product::deleted(fn () => CacheKey::bump('products'));

        Brand::saved(function (): void {
            CacheKey::bump('brands');
            CacheKey::bump('products');
        });

        Brand::deleted(function (): void {
            CacheKey::bump('brands');
            CacheKey::bump('products');
        });
    }
}
