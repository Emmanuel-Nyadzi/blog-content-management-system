<?php

declare(strict_types=1);

return [
    'name'     => env('APP_NAME', 'Blog CMS'),
    'env'      => env('APP_ENV', 'production'),
    'debug'    => (bool) env('APP_DEBUG', false),
    'url'      => env('APP_URL', 'http://localhost'),
    'timezone' => env('APP_TIMEZONE', 'UTC'),
    'locale'   => env('APP_LOCALE', 'en'),

    'key'    => env('APP_KEY'),
    'cipher' => 'AES-256-CBC',

    'max_upload_size_kb'  => (int) env('MAX_UPLOAD_SIZE_KB', 5120),
    'allowed_mime_types'  => env('ALLOWED_MIME_TYPES', 'image/jpeg,image/png,image/gif,image/webp'),

    'providers' => \Illuminate\Support\ServiceProvider::defaultProviders()->merge([
        App\Providers\AppServiceProvider::class,
    ])->toArray(),
];
