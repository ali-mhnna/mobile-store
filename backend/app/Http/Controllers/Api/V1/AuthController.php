<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\AuthService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpKernel\Exception\HttpException;

class AuthController extends Controller
{
    public function __construct(private readonly AuthService $auth) {}

    public function register(RegisterRequest $request): JsonResponse
    {
        $this->ensureStatefulSession($request);

        $user = $this->auth->register($request->validated());
        $this->startSession($request, $user);

        return response()->json([
            'user' => new UserResource($user),
        ], 201);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $this->ensureStatefulSession($request);

        $user = $this->auth->verifyCredentials($request->validated());
        $this->startSession($request, $user);

        return response()->json([
            'user' => new UserResource($user),
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json([
            'user' => new UserResource($request->user()),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        Auth::guard('web')->logout();

        if ($request->hasSession()) {
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        }

        return response()->json(['message' => 'Logged out successfully.']);
    }

    /**
     * The session cookie is the credential, so a request without a session store
     * (no stateful Origin, e.g. a plain curl call) cannot authenticate.
     */
    private function ensureStatefulSession(Request $request): void
    {
        if ($request->hasSession()) {
            return;
        }

        throw new HttpException(
            400,
            'Session authentication requires a stateful origin: send an Origin header matching SANCTUM_STATEFUL_DOMAINS and call the API with credentials (cookies).',
        );
    }

    private function startSession(Request $request, User $user): void
    {
        Auth::guard('web')->login($user);

        // Prevents session fixation: same data, brand new session id.
        $request->session()->regenerate();
    }
}
