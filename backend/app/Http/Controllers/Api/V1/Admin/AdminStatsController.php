<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Services\AdminStatsService;
use Illuminate\Http\JsonResponse;

class AdminStatsController extends Controller
{
    public function __construct(private readonly AdminStatsService $stats) {}

    public function show(): JsonResponse
    {
        return response()->json(['data' => $this->stats->summary()]);
    }
}
