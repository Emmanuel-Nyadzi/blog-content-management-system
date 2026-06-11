<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserIsEditor
{
    public function handle(Request $request, Closure $next): Response
    {
        if (! $request->user() || ! $request->user()->isEditor()) {
            return response()->json([
                'message' => 'Forbidden. Editor access required.',
            ], Response::HTTP_FORBIDDEN);
        }

        return $next($request);
    }
}
