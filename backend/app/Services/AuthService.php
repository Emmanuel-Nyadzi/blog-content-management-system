<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Role;
use App\Models\User;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Support\Facades\Hash;

class AuthService
{
    public function register(array $data): array
    {
        $role = Role::where('name', 'user')->firstOrFail();

        $user = User::create([
            'name'     => $data['name'],
            'username' => $data['username'],
            'email'    => $data['email'],
            'password' => $data['password'],  // cast 'hashed' handles bcrypt
            'role_id'  => $role->id,
        ]);

        $token = $user->createToken('auth_token')->plainTextToken;

        return ['user' => $user->load('role'), 'token' => $token];
    }

    public function login(string $email, string $password): array
    {
        $user = User::with('role')->where('email', $email)->first();

        if (! $user || ! Hash::check($password, $user->password)) {
            throw new AuthenticationException('Invalid credentials.');
        }

        if (! $user->is_active) {
            throw new AuthenticationException('Account is deactivated.');
        }

        // Revoke all previous tokens on login (single-session policy)
        $user->tokens()->delete();
        $token = $user->createToken('auth_token')->plainTextToken;

        return ['user' => $user, 'token' => $token];
    }

    public function logout(User $user): void
    {
        $user->currentAccessToken()->delete();
    }
}
