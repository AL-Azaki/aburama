<?php

require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

$project = \App\Models\Project::first();
if (!$project) {
    $project = \App\Models\Project::create([
        'title' => 'Test', 'slug' => 'test', 'category' => 'test', 'description' => 'test',
    ]);
}
try {
    $service = app(\App\Services\ProjectService::class);
    $service->updateProject($project, ['title' => 'Updated Title', 'slug' => 'test', 'category' => 'test', 'description' => 'test'], null);
    echo 'Success';
} catch (\Throwable $e) {
    echo 'Error: ' . $e->getMessage() . ' in ' . $e->getFile() . ':' . $e->getLine();
}
