<?php

declare(strict_types=1);

namespace App\Http\Requests\Comment;

use Illuminate\Foundation\Http\FormRequest;

class StoreCommentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $isGuest = ! $this->user();

        return [
            'post_id'     => ['required', 'integer', 'exists:posts,id'],
            'parent_id'   => ['nullable', 'integer', 'exists:comments,id'],
            'content'     => ['required', 'string', 'min:3', 'max:2000'],
            'guest_name'  => [$isGuest ? 'required' : 'nullable', 'string', 'max:100'],
            'guest_email' => [$isGuest ? 'required' : 'nullable', 'email', 'max:255'],
        ];
    }
}
