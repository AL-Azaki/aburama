<?php

use Illuminate\Support\Facades\Route;

Route::get('/sitemap.xml', [\App\Http\Controllers\Api\SitemapController::class, 'index']);
Route::get('/robots.txt', [\App\Http\Controllers\Api\SitemapController::class, 'robots']);

// SPA catch-all: serve React for all frontend routes
// This must come AFTER specific web routes (sitemap, robots)
// API routes (/api/*) are handled by routes/api.php and are never matched here
Route::get('/{any?}', function () {
    return view('app');
})->where('any', '^(?!api/).*$');
