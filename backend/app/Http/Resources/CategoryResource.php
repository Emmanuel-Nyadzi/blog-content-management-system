<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CategoryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'          => $this->id,
            'name'        => $this->name,
            'slug'        => $this->slug,
            'description' => $this->description,
            'color'       => $this->color,
            'sort_order'  => $this->sort_order,
            'parent'      => $this->whenLoaded('parent', fn () => new CategoryResource($this->parent)),
            'children'    => $this->whenLoaded('children', fn () => CategoryResource::collection($this->children)),
            'post_count'  => $this->when(isset($this->posts_count), $this->posts_count),
            'created_at'  => $this->created_at->toIso8601String(),
        ];
    }
}
