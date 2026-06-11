<?php

declare(strict_types=1);

namespace App\Http\Requests\Post;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePostRequest extends FormRequest
{
    public function authorize(): bool
    {
        $post = $this->route('post');

        return $this->user()->isAdmin()
            || $this->user()->id === $post->author_id;
    }

    public function rules(): array
    {
        return [
            'title'            => ['sometimes', 'string', 'max:255'],
            'content'          => ['sometimes', 'string'],
            'excerpt'          => ['nullable', 'string', 'max:500'],
            'category_id'      => ['nullable', 'integer', 'exists:categories,id'],
            'featured_image_id'=> ['nullable', 'integer', 'exists:media,id'],
            'status'           => ['sometimes', Rule::in(['draft', 'published', 'scheduled', 'archived'])],
            'published_at'     => ['nullable', 'date'],
            'is_featured'      => ['boolean'],
            'allow_comments'   => ['boolean'],
            'tags'             => ['nullable', 'array'],
            'tags.*'           => ['string', 'max:80'],
            'meta_title'       => ['nullable', 'string', 'max:160'],
            'meta_description' => ['nullable', 'string', 'max:300'],
            'meta_keywords'    => ['nullable', 'string', 'max:255'],
        ];
    }
}
