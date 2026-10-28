<?php
require dirname(__DIR__).'/vendor/autoload.php';
$app = require_once dirname(__DIR__).'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

try {
    $project = App\Models\Project::create([
        'title' => 'Test',
        'slug' => 'test-1',
        'category' => 'test',
        'description' => 'test'
    ]);
    
    $project->images()->create([
        'image_path' => 'test1.jpg',
        'sort_order' => 0,
        'is_primary' => true
    ]);

    $project->images()->create([
        'image_path' => 'test2.jpg',
        'sort_order' => 1,
        'is_primary' => false
    ]);

    echo "SUCCESS: Created project and images.\n";
    $project->forceDelete();
} catch (\Exception $e) {
    echo 'ERROR: ' . $e->getMessage() . "\n" . $e->getTraceAsString();
}
