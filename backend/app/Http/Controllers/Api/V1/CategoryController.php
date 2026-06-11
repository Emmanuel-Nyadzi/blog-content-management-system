<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Category\StoreCategoryRequest;
use App\Http\Requests\Category\UpdateCategoryRequest;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Symfony\Component\HttpFoundation\Response;

class CategoryController extends Controller
{
    // GET /api/v1/categories  — public
    public function index(): AnonymousResourceCollection
    {
        $categories = Category::with('children')
            ->withCount('posts')
            ->whereNull('parent_id')
            ->orderBy('sort_order')
            ->get();

        return CategoryResource::collection($categories);
    }

    // GET /api/v1/categories/{slug}  — public
    public function show(Category $category): JsonResponse
    {
        $category->loadMissing(['parent', 'children']);
        $category->loadCount('posts');

        return response()->json(['data' => new CategoryResource($category)]);
    }

    // POST /api/v1/admin/categories
    public function store(StoreCategoryRequest $request): JsonResponse
    {
        $category = Category::create($request->validated());

        return response()->json(['data' => new CategoryResource($category)], Response::HTTP_CREATED);
    }

    // PUT /api/v1/admin/categories/{category}
    public function update(UpdateCategoryRequest $request, Category $category): JsonResponse
    {
        $category->update($request->validated());

        return response()->json(['data' => new CategoryResource($category->refresh())]);
    }

    // DELETE /api/v1/admin/categories/{category}
    public function destroy(Category $category): JsonResponse
    {
        // Reassign child categories to parent's parent before deleting
        $category->children()->update(['parent_id' => $category->parent_id]);
        $category->delete();

        return response()->json(['message' => 'Category deleted.']);
    }
}
