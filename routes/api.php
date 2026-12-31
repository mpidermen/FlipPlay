<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\ReviewController;
// ========================================
// AUTHENTICATION - PUBLIC
// ========================================

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// ========================================
// MEDIA - PUBLIC READ ACCESS
// ========================================

Route::get('/media', [MediaController::class, 'index']);
Route::get('/media/{media}', [MediaController::class, 'show']);
Route::get(
    '/media/{media}/reviews',
    [ReviewController::class, 'index']
);
// ========================================
// AUTHENTICATED ROUTES
// ========================================

Route::middleware('auth:api')->group(function () {

    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // USER COLLECTION
    Route::post(
        '/users/{user}/collection/{media}',
        [MediaController::class, 'addToCollection']
    );

    Route::get(
        '/users/{user}/collection',
        [MediaController::class, 'userCollection']
    );

    Route::delete(
        '/users/{user}/collection/{media}',
        [MediaController::class, 'removeFromCollection']
    );

    // ====================================
    // CREATOR STUDIO - CREATOR ONLY
    // ====================================

    Route::middleware('role:creator')->group(function () {

        Route::post('/media', [MediaController::class, 'store']);

        Route::put('/media/{media}', [MediaController::class, 'update']);
        Route::patch('/media/{media}', [MediaController::class, 'update']);

        Route::delete('/media/{media}', [MediaController::class, 'destroy']);

    });
    Route::middleware('auth:api')->group(function () {
        // REVIEW
        Route::post(
            '/media/{media}/reviews',
            [ReviewController::class, 'store']
        );

        Route::put(
            '/reviews/{review}',
            [ReviewController::class, 'update']
        );

        Route::delete(
            '/reviews/{review}',
            [ReviewController::class, 'destroy']
        );
    });
});
