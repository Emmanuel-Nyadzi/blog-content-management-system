<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PostResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'             => $this->id,
            'title'          => $this->title,
            'slug'           => $this->slug,
            'excerpt'        => $this->excerpt,
            'content'        => $this->when(
                $request->routeIs('api.v1.posts.show') || $request->routeIs('api.v1.admin.*'),
                $this->content
            ),
            'status'         => $this->status,
            'is_featured'    => $this->is_featured,
            'allow_comments' => $this->allow_comments,
            'view_count'     => $this->view_count,
            'published_at'   => $this->published_at?->toIso8601String(),
            'created_at'     => $this->created_at->toIso8601String(),
            'updated_at'     => $this->updated_at->toIso8601String(),

            // SEO
            'meta_title'       => $this->meta_title,
            'meta_description' => $this->meta_description,
            'meta_keywords'    => $this->meta_keywords,
            'og_image'         => $this->og_image,

            // Relations
            'author'          => $this->whenLoaded('author', fn () => new UserResource($this->author)),
            'category'        => $this->whenLoaded('category', fn () => new CategoryResource($this->category)),
            'featured_image'  => $this->whenLoaded('featuredImage', fn () => new MediaResource($this->featuredImage)),
            'tags'            => $this->whenLoaded('tags', fn () => $this->tags->map(fn ($tag) => [
                'id'   => $tag->id,
                'name' => $tag->name,
                'slug' => $tag->slug,
            ])),
            'comment_count'   => $this->when(isset($this->approved_comments_count), $this->approved_comments_count),
        ];
    }
}
