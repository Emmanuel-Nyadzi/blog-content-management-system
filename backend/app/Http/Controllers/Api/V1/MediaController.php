<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Media\StoreMediaRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use App\Services\MediaService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Symfony\Component\HttpFoundation\Response;

class MediaController extends Controller
{
    public function __construct(private readonly MediaService $mediaService) {}

    // GET /api/v1/admin/media
    public function index(Request $request): AnonymousResourceCollection
    {
        $media = Media::with('user')
            ->when($request->filled('type'), fn ($q) => $q->where('mime_type', 'like', $request->type . '/%'))
            ->when($request->filled('search'), fn ($q) => $q->where('original_filename', 'like', "%{$request->search}%"))
            ->latest()
            ->paginate($request->integer('per_page', 20));

        return MediaResource::collection($media);
    }

    // POST /api/v1/admin/media
    public function store(StoreMediaRequest $request): JsonResponse
    {
        $media = $this->mediaService->store(
            $request->file('file'),
            $request->user(),
            $request->only(['alt_text', 'caption']),
        );

        return response()->json([
            'data'    => new MediaResource($media->load('user')),
            'message' => 'File uploaded successfully.',
        ], Response::HTTP_CREATED);
    }

    // PATCH /api/v1/admin/media/{media}
    public function update(Request $request, Media $media): JsonResponse
    {
        $validated = $request->validate([
            'alt_text' => ['nullable', 'string', 'max:255'],
            'caption'  => ['nullable', 'string', 'max:500'],
        ]);

        $media->update($validated);

        return response()->json(['data' => new MediaResource($media)]);
    }

    // DELETE /api/v1/admin/media/{media}
    public function destroy(Media $media): JsonResponse
    {
        $this->mediaService->delete($media);

        return response()->json(['message' => 'Media deleted.']);
    }
}
