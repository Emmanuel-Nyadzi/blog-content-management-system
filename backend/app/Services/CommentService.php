<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Comment;
use App\Models\Post;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\Request;

class CommentService
{
    public function listForPost(Post $post, int $perPage = 20): LengthAwarePaginator
    {
        return $post->approvedComments()
            ->with(['user', 'replies.user'])
            ->latest()
            ->paginate($perPage);
    }

    public function listAdmin(array $filters = []): LengthAwarePaginator
    {
        return Comment::with(['post', 'user'])
            ->when(isset($filters['status']), fn ($q) => $q->where('status', $filters['status']))
            ->when(isset($filters['post_id']), fn ($q) => $q->where('post_id', $filters['post_id']))
            ->latest()
            ->paginate($filters['per_page'] ?? 20);
    }

    public function create(array $data, Request $request, ?User $user): Comment
    {
        $autoApprove = $user && $user->isEditor();

        return Comment::create([
            'post_id'     => $data['post_id'],
            'user_id'     => $user?->id,
            'parent_id'   => $data['parent_id'] ?? null,
            'guest_name'  => $data['guest_name'] ?? null,
            'guest_email' => $data['guest_email'] ?? null,
            'content'     => $data['content'],
            'status'      => $autoApprove ? 'approved' : 'pending',
            'ip_address'  => $request->ip(),
            'user_agent'  => $request->userAgent(),
        ]);
    }

    public function updateStatus(Comment $comment, string $status): Comment
    {
        $comment->update(['status' => $status]);
        return $comment;
    }

    public function delete(Comment $comment): void
    {
        $comment->delete();
    }
}
