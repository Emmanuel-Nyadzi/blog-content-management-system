<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MediaResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'                => $this->id,
            'url'               => $this->url,
            'filename'          => $this->filename,
            'original_filename' => $this->original_filename,
            'mime_type'         => $this->mime_type,
            'size'              => $this->size,
            'width'             => $this->width,
            'height'            => $this->height,
            'alt_text'          => $this->alt_text,
            'caption'           => $this->caption,
            'uploaded_by'       => $this->whenLoaded('user', fn () => [
                'id'   => $this->user->id,
                'name' => $this->user->name,
            ]),
            'created_at'        => $this->created_at->toIso8601String(),
        ];
    }
}
