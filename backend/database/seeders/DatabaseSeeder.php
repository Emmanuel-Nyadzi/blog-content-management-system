<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // ── Permissions ────────────────────────────────────────────────────
        $permissions = [
            ['name' => 'posts.create',      'display_name' => 'Create Posts',      'group' => 'posts'],
            ['name' => 'posts.edit',        'display_name' => 'Edit Posts',        'group' => 'posts'],
            ['name' => 'posts.delete',      'display_name' => 'Delete Posts',      'group' => 'posts'],
            ['name' => 'posts.publish',     'display_name' => 'Publish Posts',     'group' => 'posts'],
            ['name' => 'categories.manage', 'display_name' => 'Manage Categories', 'group' => 'categories'],
            ['name' => 'comments.moderate', 'display_name' => 'Moderate Comments', 'group' => 'comments'],
            ['name' => 'media.upload',      'display_name' => 'Upload Media',      'group' => 'media'],
            ['name' => 'media.delete',      'display_name' => 'Delete Media',      'group' => 'media'],
            ['name' => 'users.manage',      'display_name' => 'Manage Users',      'group' => 'users'],
        ];

        $createdPermissions = collect($permissions)->mapWithKeys(function (array $p) {
            $perm = Permission::firstOrCreate(['name' => $p['name']], $p);
            return [$p['name'] => $perm->id];
        });

        // ── Roles ──────────────────────────────────────────────────────────
        $adminRole = Role::firstOrCreate(['name' => 'admin'], [
            'display_name' => 'Administrator',
            'description'  => 'Full system access.',
        ]);

        $editorRole = Role::firstOrCreate(['name' => 'editor'], [
            'display_name' => 'Editor',
            'description'  => 'Can create and manage content.',
        ]);

        $userRole = Role::firstOrCreate(['name' => 'user'], [
            'display_name' => 'User',
            'description'  => 'Registered reader.',
        ]);

        // Admin gets all permissions
        $adminRole->permissions()->sync($createdPermissions->values());

        // Editor gets content permissions
        $editorRole->permissions()->sync($createdPermissions->only([
            'posts.create', 'posts.edit', 'posts.publish',
            'comments.moderate', 'media.upload',
        ])->values());

        // ── Admin User ─────────────────────────────────────────────────────
        User::firstOrCreate(['email' => 'admin@blogcms.com'], [
            'id'       => Str::uuid(),
            'name'     => 'Administrator',
            'username' => 'admin',
            'password' => Hash::make('Admin@1234'),
            'role_id'  => $adminRole->id,
        ]);

        // ── Demo Editor ────────────────────────────────────────────────────
        User::firstOrCreate(['email' => 'editor@blogcms.com'], [
            'id'       => Str::uuid(),
            'name'     => 'Demo Editor',
            'username' => 'editor',
            'password' => Hash::make('Editor@1234'),
            'role_id'  => $editorRole->id,
        ]);

        // ── Seed Categories ────────────────────────────────────────────────
        $categoryData = [
            ['name' => 'Technology',  'color' => '#3B82F6', 'description' => 'Tech news and tutorials'],
            ['name' => 'Design',      'color' => '#8B5CF6', 'description' => 'UI/UX and graphic design'],
            ['name' => 'Business',    'color' => '#10B981', 'description' => 'Business and entrepreneurship'],
            ['name' => 'Lifestyle',   'color' => '#F59E0B', 'description' => 'Life, travel, food and more'],
        ];

        foreach ($categoryData as $cat) {
            Category::firstOrCreate(['name' => $cat['name']], array_merge($cat, [
                'slug' => Str::slug($cat['name']),
            ]));
        }
    }
}
