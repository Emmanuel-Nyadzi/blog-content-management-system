<?php

declare(strict_types=1);

namespace App\Http\Requests\Post;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePostRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->isEditor();
    }

    public function rules(): array
    {
        return [
            'title'            => ['required', 'string', 'max:255'],
            'content'          => ['required', 'string'],
            'excerpt'          => ['nullable', 'string', 'max:500'],
            'category_id'      => ['nullable', 'integer', 'exists:categories,id'],
            'featured_image_id'=> ['nullable', 'integer', 'exists:media,id'],
            'status'           => ['required', Rule::in(['draft', 'published', 'scheduled', 'archived'])],
            'published_at'     => ['nullable', 'date', 'required_if:status,scheduled'],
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
