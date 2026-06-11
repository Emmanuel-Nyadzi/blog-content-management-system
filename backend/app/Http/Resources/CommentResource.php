<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CommentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'          => $this->id,
            'content'     => $this->content,
            'status'      => $this->status,
            'author_name' => $this->author_name,
            'parent_id'   => $this->parent_id,
            'created_at'  => $this->created_at->toIso8601String(),
            'post'        => $this->whenLoaded('post', fn () => [
                'id'    => $this->post->id,
                'title' => $this->post->title,
                'slug'  => $this->post->slug,
            ]),
            'user'        => $this->whenLoaded('user', fn () => $this->user ? [
                'id'     => $this->user->id,
                'name'   => $this->user->name,
                'avatar' => $this->user->avatar,
            ] : null),
            'replies'     => $this->whenLoaded('replies', fn () => CommentResource::collection(
                $this->replies->where('status', 'approved')
            )),
        ];
    }
}
