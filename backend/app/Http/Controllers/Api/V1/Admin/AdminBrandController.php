<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreBrandRequest;
use App\Http\Requests\Admin\UpdateBrandRequest;
use App\Http\Resources\BrandResource;
use App\Models\Brand;
use App\Services\BrandService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class AdminBrandController extends Controller
{
    public function __construct(private readonly BrandService $brands) {}

    public function index(): AnonymousResourceCollection
    {
        return BrandResource::collection($this->brands->allForAdmin());
    }

    public function store(StoreBrandRequest $request): JsonResponse
    {
        $brand = $this->brands->create($request->validated(), $request->file('logo'));

        return (new BrandResource($brand))->response()->setStatusCode(201);
    }

    public function update(UpdateBrandRequest $request, Brand $brand): BrandResource
    {
        return new BrandResource(
            $this->brands->update($brand, $request->validated(), $request->file('logo'))
        );
    }

    public function destroy(Brand $brand): Response
    {
        $this->brands->delete($brand);

        return response()->noContent();
    }
}
