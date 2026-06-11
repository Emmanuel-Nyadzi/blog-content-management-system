<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Post;
use App\Models\Tag;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Str;

class PostService
{
    public function listPublished(array $filters = []): LengthAwarePaginator
    {
        return Post::with(['author', 'category', 'featuredImage', 'tags'])
            ->withCount('approvedComments as approved_comments_count')
            ->published()
            ->when(isset($filters['category']), fn ($q) => $q->whereHas('category', fn ($q2) => $q2->where('slug', $filters['category'])))
            ->when(isset($filters['tag']), fn ($q) => $q->whereHas('tags', fn ($q2) => $q2->where('slug', $filters['tag'])))
            ->when(isset($filters['search']), fn ($q) => $q->whereFullText(['title', 'content', 'excerpt'], $filters['search']))
            ->when(isset($filters['author']), fn ($q) => $q->whereHas('author', fn ($q2) => $q2->where('username', $filters['author'])))
            ->latest('published_at')
            ->paginate($filters['per_page'] ?? 12);
    }

    public function listAdmin(array $filters = []): LengthAwarePaginator
    {
        return Post::with(['author', 'category', 'featuredImage'])
            ->withCount('approvedComments as approved_comments_count')
            ->when(isset($filters['status']), fn ($q) => $q->where('status', $filters['status']))
            ->when(isset($filters['search']), fn ($q) => $q->where('title', 'like', "%{$filters['search']}%"))
            ->latest()
            ->paginate($filters['per_page'] ?? 15);
    }

    public function create(array $data, User $author): Post
    {
        $post = Post::create([
            ...$data,
            'author_id'    => $author->id,
            'published_at' => $data['status'] === 'published' ? ($data['published_at'] ?? now()) : ($data['published_at'] ?? null),
        ]);

        if (isset($data['tags'])) {
            $this->syncTags($post, $data['tags']);
        }

        return $post->load(['author', 'category', 'featuredImage', 'tags']);
    }

    public function update(Post $post, array $data): Post
    {
        if ($data['status'] ?? null === 'published' && $post->status !== 'published') {
            $data['published_at'] = $data['published_at'] ?? now();
        }

        $post->update($data);

        if (array_key_exists('tags', $data)) {
            $this->syncTags($post, $data['tags'] ?? []);
        }

        return $post->refresh()->load(['author', 'category', 'featuredImage', 'tags']);
    }

    public function delete(Post $post): void
    {
        $post->delete();
    }

    private function syncTags(Post $post, array $tagNames): void
    {
        $tagIds = collect($tagNames)->map(function (string $name) {
            return Tag::firstOrCreate(
                ['slug' => Str::slug($name)],
                ['name' => $name]
            )->id;
        });

        $post->tags()->sync($tagIds);
    }
}
