<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Media;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class MediaService
{
    public function store(UploadedFile $file, User $user, array $meta = []): Media
    {
        $filename  = Str::uuid() . '.' . $file->getClientOriginalExtension();
        $year      = now()->format('Y');
        $month     = now()->format('m');
        $path      = "uploads/{$year}/{$month}/{$filename}";

        Storage::disk('public')->put($path, file_get_contents($file->getRealPath()));

        [$width, $height] = $this->getImageDimensions($file);

        return Media::create([
            'user_id'           => $user->id,
            'disk'              => 'public',
            'path'              => $path,
            'filename'          => $filename,
            'original_filename' => $file->getClientOriginalName(),
            'mime_type'         => $file->getMimeType(),
            'size'              => $file->getSize(),
            'width'             => $width,
            'height'            => $height,
            'alt_text'          => $meta['alt_text'] ?? null,
            'caption'           => $meta['caption'] ?? null,
        ]);
    }

    public function delete(Media $media): void
    {
        Storage::disk($media->disk)->delete($media->path);
        $media->delete();
    }

    private function getImageDimensions(UploadedFile $file): array
    {
        if (str_starts_with($file->getMimeType(), 'image/')) {
            $size = getimagesize($file->getRealPath());
            return [$size[0] ?? null, $size[1] ?? null];
        }

        return [null, null];
    }
}
