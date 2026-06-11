<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserIsActive
{
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->user() && ! $request->user()->is_active) {
            $request->user()->tokens()->delete();

            return response()->json([
                'message' => 'Account is deactivated.',
            ], Response::HTTP_FORBIDDEN);
        }

        return $next($request);
    }
}
