<?php

declare(strict_types=1);

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\CategoryController;
use App\Http\Controllers\Api\V1\CommentController;
use App\Http\Controllers\Api\V1\DashboardController;
use App\Http\Controllers\Api\V1\MediaController;
use App\Http\Controllers\Api\V1\PostController;
use App\Http\Controllers\Api\V1\UserController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API v1 Routes
|--------------------------------------------------------------------------
*/

Route::prefix('v1')->name('api.v1.')->group(function () {

    // ── Public Auth ──────────────────────────────────────────────────────
    Route::prefix('auth')->name('auth.')->group(function () {
        Route::post('register', [AuthController::class, 'register'])->name('register');
        Route::post('login',    [AuthController::class, 'login'])->name('login');
    });

    // ── Public Blog Endpoints ─────────────────────────────────────────────
    Route::prefix('posts')->name('posts.')->group(function () {
        Route::get('/',        [PostController::class, 'index'])->name('index');
        Route::get('{post:slug}', [PostController::class, 'show'])->name('show');
        Route::get('{post:slug}/comments', [CommentController::class, 'index'])->name('comments.index');
    });

    Route::prefix('categories')->name('categories.')->group(function () {
        Route::get('/',        [CategoryController::class, 'index'])->name('index');
        Route::get('{category:slug}', [CategoryController::class, 'show'])->name('show');
    });

    // ── Authenticated Routes ──────────────────────────────────────────────
    Route::middleware(['auth:sanctum', 'active'])->group(function () {

        Route::prefix('auth')->name('auth.')->group(function () {
            Route::get('me',     [AuthController::class, 'me'])->name('me');
            Route::post('logout',[AuthController::class, 'logout'])->name('logout');
        });

        Route::patch('profile', [UserController::class, 'updateProfile'])->name('profile.update');

        // Comments — any authenticated or guest user can submit
        Route::post('comments', [CommentController::class, 'store'])->name('comments.store');

        // ── Editor + Admin Routes ─────────────────────────────────────────
        Route::middleware('editor')->prefix('admin')->name('admin.')->group(function () {

            Route::get('dashboard', DashboardController::class)->name('dashboard');

            // Posts
            Route::get('posts',              [PostController::class, 'adminIndex'])->name('posts.index');
            Route::post('posts',             [PostController::class, 'store'])->name('posts.store');
            Route::get('posts/{post}',       [PostController::class, 'adminShow'])->name('posts.show');
            Route::put('posts/{post}',       [PostController::class, 'update'])->name('posts.update');
            Route::delete('posts/{post}',    [PostController::class, 'destroy'])->name('posts.destroy');

            // Media
            Route::get('media',              [MediaController::class, 'index'])->name('media.index');
            Route::post('media',             [MediaController::class, 'store'])->name('media.store');
            Route::patch('media/{media}',    [MediaController::class, 'update'])->name('media.update');
            Route::delete('media/{media}',   [MediaController::class, 'destroy'])->name('media.destroy');

            // Comments moderation
            Route::get('comments',                          [CommentController::class, 'adminIndex'])->name('comments.index');
            Route::patch('comments/{comment}/status',       [CommentController::class, 'updateStatus'])->name('comments.status');
            Route::delete('comments/{comment}',             [CommentController::class, 'destroy'])->name('comments.destroy');

            // ── Admin Only Routes ──────────────────────────────────────────
            Route::middleware('admin')->group(function () {

                // Categories
                Route::post('categories',              [CategoryController::class, 'store'])->name('categories.store');
                Route::put('categories/{category}',    [CategoryController::class, 'update'])->name('categories.update');
                Route::delete('categories/{category}', [CategoryController::class, 'destroy'])->name('categories.destroy');

                // Users
                Route::get('users',              [UserController::class, 'index'])->name('users.index');
                Route::get('users/{user}',       [UserController::class, 'show'])->name('users.show');
                Route::patch('users/{user}',     [UserController::class, 'update'])->name('users.update');
                Route::delete('users/{user}',    [UserController::class, 'destroy'])->name('users.destroy');
            });
        });
    });

    // Guest comment (unauthenticated)
    Route::post('comments', [CommentController::class, 'store'])->name('comments.guest');
});
