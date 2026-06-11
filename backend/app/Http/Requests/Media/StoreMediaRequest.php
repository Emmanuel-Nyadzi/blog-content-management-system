<?php

declare(strict_types=1);

namespace App\Http\Requests\Media;

use Illuminate\Foundation\Http\FormRequest;

class StoreMediaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->isEditor();
    }

    public function rules(): array
    {
        $maxKb    = (int) config('app.max_upload_size_kb', 5120);
        $mimeList = config('app.allowed_mime_types', 'image/jpeg,image/png,image/gif,image/webp');

        return [
            'file'      => [
                'required',
                'file',
                "max:{$maxKb}",
                "mimetypes:{$mimeList}",
            ],
            'alt_text'  => ['nullable', 'string', 'max:255'],
            'caption'   => ['nullable', 'string', 'max:500'],
        ];
    }
}
