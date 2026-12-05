<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\BrandResource;
use App\Services\BrandService;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class BrandController extends Controller
{
    public function __construct(private readonly BrandService $brands) {}

    public function index(): AnonymousResourceCollection
    {
        return BrandResource::collection($this->brands->all());
    }
}
