<?php

declare(strict_types=1);

namespace App\Http\Requests\Category;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateCategoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->isAdmin();
    }

    public function rules(): array
    {
        $id = $this->route('category')->id;

        return [
            'name'        => ['sometimes', 'string', 'max:100', Rule::unique('categories', 'name')->ignore($id)],
            'description' => ['nullable', 'string', 'max:500'],
            'color'       => ['nullable', 'string', 'regex:/^#([A-Fa-f0-9]{6})$/'],
            'parent_id'   => ['nullable', 'integer', 'exists:categories,id', Rule::notIn([$id])],
            'sort_order'  => ['integer', 'min:0'],
        ];
    }
}
