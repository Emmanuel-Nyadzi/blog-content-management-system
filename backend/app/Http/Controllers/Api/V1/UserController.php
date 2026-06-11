<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Symfony\Component\HttpFoundation\Response;

class UserController extends Controller
{
    // GET /api/v1/admin/users
    public function index(Request $request): AnonymousResourceCollection
    {
        $users = User::with('role')
            ->withCount('posts')
            ->when($request->filled('search'), fn ($q) => $q->where('name', 'like', "%{$request->search}%")
                                                             ->orWhere('email', 'like', "%{$request->search}%"))
            ->when($request->filled('role'), fn ($q) => $q->whereHas('role', fn ($q2) => $q2->where('name', $request->role)))
            ->latest()
            ->paginate($request->integer('per_page', 20));

        return UserResource::collection($users);
    }

    // GET /api/v1/admin/users/{user}
    public function show(User $user): JsonResponse
    {
        $user->loadMissing('role');
        $user->loadCount('posts');

        return response()->json(['data' => new UserResource($user)]);
    }

    // PATCH /api/v1/admin/users/{user}
    public function update(Request $request, User $user): JsonResponse
    {
        $validated = $request->validate([
            'name'      => ['sometimes', 'string', 'max:150'],
            'username'  => ['sometimes', 'string', 'max:60', Rule::unique('users')->ignore($user->id)],
            'email'     => ['sometimes', 'email', 'max:255', Rule::unique('users')->ignore($user->id)],
            'role_id'   => ['sometimes', 'integer', 'exists:roles,id'],
            'is_active' => ['sometimes', 'boolean'],
            'bio'       => ['nullable', 'string', 'max:500'],
        ]);

        $user->update($validated);

        return response()->json(['data' => new UserResource($user->fresh('role'))]);
    }

    // PATCH /api/v1/profile  — current user updates own profile
    public function updateProfile(Request $request): JsonResponse
    {
        $user      = $request->user();
        $validated = $request->validate([
            'name'         => ['sometimes', 'string', 'max:150'],
            'username'     => ['sometimes', 'string', 'max:60', Rule::unique('users')->ignore($user->id)],
            'bio'          => ['nullable', 'string', 'max:500'],
            'password'     => ['sometimes', 'confirmed', Password::min(8)->mixedCase()->numbers()],
        ]);

        if (isset($validated['password'])) {
            $validated['password'] = bcrypt($validated['password']);
        }

        $user->update($validated);

        return response()->json(['data' => new UserResource($user->fresh('role'))]);
    }

    // DELETE /api/v1/admin/users/{user}
    public function destroy(User $user): JsonResponse
    {
        if ($user->isAdmin()) {
            return response()->json(['message' => 'Cannot delete an admin account.'], Response::HTTP_FORBIDDEN);
        }

        $user->delete();

        return response()->json(['message' => 'User deleted.']);
    }
}
