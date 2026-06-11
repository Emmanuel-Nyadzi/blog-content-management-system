<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Post\StorePostRequest;
use App\Http\Requests\Post\UpdatePostRequest;
use App\Http\Resources\PostResource;
use App\Models\Post;
use App\Services\PostService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Symfony\Component\HttpFoundation\Response;

class PostController extends Controller
{
    public function __construct(private readonly PostService $postService) {}

    // GET /api/v1/posts  — public index
    public function index(Request $request): AnonymousResourceCollection
    {
        $posts = $this->postService->listPublished($request->only(['category', 'tag', 'search', 'author', 'per_page']));

        return PostResource::collection($posts);
    }

    // GET /api/v1/posts/{slug}  — public single post
    public function show(Post $post): JsonResponse
    {
        if ($post->status !== 'published' || $post->published_at > now()) {
            abort(404);
        }

        $post->incrementViewCount();

        $post->loadMissing(['author.role', 'category', 'featuredImage', 'tags', 'approvedComments.user', 'approvedComments.replies.user']);

        return response()->json(['data' => new PostResource($post)]);
    }

    // GET /api/v1/admin/posts  — admin index (all statuses)
    public function adminIndex(Request $request): AnonymousResourceCollection
    {
        $posts = $this->postService->listAdmin($request->only(['status', 'search', 'per_page']));

        return PostResource::collection($posts);
    }

    // POST /api/v1/admin/posts
    public function store(StorePostRequest $request): JsonResponse
    {
        $post = $this->postService->create($request->validated(), $request->user());

        return response()->json(['data' => new PostResource($post)], Response::HTTP_CREATED);
    }

    // PUT /api/v1/admin/posts/{post}
    public function update(UpdatePostRequest $request, Post $post): JsonResponse
    {
        $post = $this->postService->update($post, $request->validated());

        return response()->json(['data' => new PostResource($post)]);
    }

    // DELETE /api/v1/admin/posts/{post}
    public function destroy(Post $post): JsonResponse
    {
        $this->authorize('delete', $post);
        $this->postService->delete($post);

        return response()->json(['message' => 'Post deleted.'], Response::HTTP_OK);
    }

    // GET /api/v1/admin/posts/{post}  — admin single (includes draft)
    public function adminShow(Post $post): JsonResponse
    {
        $post->loadMissing(['author.role', 'category', 'featuredImage', 'tags']);

        return response()->json(['data' => new PostResource($post)]);
    }
}
