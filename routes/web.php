<?php

use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Route;

Route::get('/sitemap.xml', [\App\Http\Controllers\Api\SitemapController::class, 'index']);
Route::get('/robots.txt', [\App\Http\Controllers\Api\SitemapController::class, 'robots']);

Route::get('/storage/{path}', function (string $path) {
    if (str_contains($path, '..')) {
        abort(404);
    }

    $disk = Storage::disk('public');
    if (!$disk->exists($path)) {
        abort(404);
    }

    return response()->file($disk->path($path));
})->where('path', '.*');

// SPA catch-all: serve React for all frontend routes
// This must come AFTER specific web routes (sitemap, robots)
// API routes (/api/*) are handled by routes/api.php and are never matched here
Route::get('/{any?}', function () {
    return view('app');
})->where('any', '^(?!api/).*$');
