<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateUserRoleRequest;
use App\Http\Requests\Admin\UserIndexRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\UserService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class AdminUserController extends Controller
{
    public function __construct(private readonly UserService $users) {}

    public function index(UserIndexRequest $request): AnonymousResourceCollection
    {
        return UserResource::collection(
            $this->users->paginate($request->filters(), $request->perPage())
        );
    }

    public function updateRole(UpdateUserRoleRequest $request, User $user): UserResource
    {
        /** @var User $actor */
        $actor = $request->user();

        return new UserResource(
            $this->users->updateRole($user, UserRole::from($request->validated()['role']), $actor)
        );
    }

    public function destroy(Request $request, User $user): Response
    {
        /** @var User $actor */
        $actor = $request->user();

        $this->users->delete($user, $actor);

        return response()->noContent();
    }
}
