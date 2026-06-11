<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Comment\StoreCommentRequest;
use App\Http\Resources\CommentResource;
use App\Models\Comment;
use App\Models\Post;
use App\Services\CommentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\Response;

class CommentController extends Controller
{
    public function __construct(private readonly CommentService $commentService) {}

    // GET /api/v1/posts/{post}/comments  — public approved comments
    public function index(Post $post): AnonymousResourceCollection
    {
        $comments = $this->commentService->listForPost($post);

        return CommentResource::collection($comments);
    }

    // POST /api/v1/posts/{post}/comments
    public function store(StoreCommentRequest $request): JsonResponse
    {
        $post = Post::findOrFail($request->validated('post_id'));

        if (! $post->allow_comments) {
            return response()->json(['message' => 'Comments are disabled for this post.'], Response::HTTP_FORBIDDEN);
        }

        $comment = $this->commentService->create(
            $request->validated(),
            $request,
            $request->user()
        );

        $comment->loadMissing(['user', 'replies']);

        $message = $comment->status === 'approved'
            ? 'Comment posted.'
            : 'Comment submitted and awaiting moderation.';

        return response()->json([
            'data'    => new CommentResource($comment),
            'message' => $message,
        ], Response::HTTP_CREATED);
    }

    // GET /api/v1/admin/comments  — admin list
    public function adminIndex(Request $request): AnonymousResourceCollection
    {
        $comments = $this->commentService->listAdmin($request->only(['status', 'post_id', 'per_page']));

        return CommentResource::collection($comments);
    }

    // PATCH /api/v1/admin/comments/{comment}/status
    public function updateStatus(Request $request, Comment $comment): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(['approved', 'pending', 'spam', 'trash'])],
        ]);

        $comment = $this->commentService->updateStatus($comment, $validated['status']);

        return response()->json(['data' => new CommentResource($comment)]);
    }

    // DELETE /api/v1/admin/comments/{comment}
    public function destroy(Comment $comment): JsonResponse
    {
        $this->commentService->delete($comment);

        return response()->json(['message' => 'Comment deleted.']);
    }
}
