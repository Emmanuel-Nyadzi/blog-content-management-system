<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Comment;
use App\Models\Media;
use App\Models\Post;
use App\Models\User;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    // GET /api/v1/admin/dashboard
    public function __invoke(): JsonResponse
    {
        return response()->json([
            'data' => [
                'stats' => [
                    'posts'             => Post::count(),
                    'published_posts'   => Post::where('status', 'published')->count(),
                    'draft_posts'       => Post::where('status', 'draft')->count(),
                    'total_views'       => Post::sum('view_count'),
                    'users'             => User::count(),
                    'comments'          => Comment::count(),
                    'pending_comments'  => Comment::where('status', 'pending')->count(),
                    'media'             => Media::count(),
                ],
                'recent_posts'    => Post::with('author')->latest()->limit(5)->get(['id', 'title', 'slug', 'status', 'author_id', 'created_at']),
                'recent_comments' => Comment::with('post')->where('status', 'pending')->latest()->limit(5)->get(),
            ],
        ]);
    }
}
