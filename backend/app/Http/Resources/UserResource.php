<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'         => $this->id,
            'name'       => $this->name,
            'username'   => $this->username,
            'email'      => $this->when($request->user()?->isAdmin() || $request->user()?->id === $this->id, $this->email),
            'avatar'     => $this->avatar,
            'bio'        => $this->bio,
            'is_active'  => $this->is_active,
            'role'       => $this->whenLoaded('role', fn () => [
                'id'           => $this->role->id,
                'name'         => $this->role->name,
                'display_name' => $this->role->display_name,
            ]),
            'post_count' => $this->when(isset($this->posts_count), $this->posts_count),
            'created_at' => $this->created_at->toIso8601String(),
        ];
    }
}
