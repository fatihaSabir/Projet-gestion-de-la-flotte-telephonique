<?php

namespace App\Http\Middleware;

use Closure;
use Exception;
use Tymon\JWTAuth\Facades\JWTAuth;
use Tymon\JWTAuth\Exceptions\TokenExpiredException;
use Tymon\JWTAuth\Exceptions\TokenInvalidException;

class JwtMiddleware
{
    public function handle($request, Closure $next)
    {
        try {
            $user = JWTAuth::parseToken()->authenticate();
            if (!$user) {
                return response()->json(['message' => 'Utilisateur non trouvé'], 404);
            }
        } catch (TokenExpiredException $e) {
            return response()->json(['message' => 'Session expirée, veuillez vous reconnecter', 'error' => 'token_expired'], 401);
        } catch (TokenInvalidException $e) {
            return response()->json(['message' => 'Token invalide', 'error' => 'token_invalid'], 401);
        } catch (Exception $e) {
            return response()->json(['message' => 'Token absent', 'error' => 'token_absent'], 401);
        }
        return $next($request);
    }
}
