<?php
require dirname(__DIR__).'/vendor/autoload.php';
$app = require_once dirname(__DIR__).'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use App\Http\Controllers\Api\ProjectController;
use App\Http\Requests\StoreProjectRequest;

try {
    $file1 = UploadedFile::fake()->image('test1.jpg');
    $file2 = UploadedFile::fake()->image('test2.jpg');
    $videoFile = UploadedFile::fake()->create('test.mp4', 100, 'video/mp4');

    $request = StoreProjectRequest::create('/api/projects', 'POST', [
        'title' => 'Test API 2',
        'slug' => 'test-api-2',
        'category' => 'test',
        'description' => 'test api desc',
    ]);
    
    // Bypass authorization for testing
    $request->setContainer($app);
    $request->merge([
        'images' => [$file1, $file2],
        'video' => $videoFile,
        'primary_image_index' => 0
    ]);
    $request->files->set('images', [$file1, $file2]);
    $request->files->set('video', $videoFile);
    
    // Setup validator manually for the request
    $validator = app('validator')->make($request->all(), (new StoreProjectRequest())->rules());
    $request->setValidator($validator);

    $controller = app(ProjectController::class);
    $response = $controller->store($request);
    
    echo "Response Status: " . $response->getStatusCode() . "\n";
    echo $response->getContent();
} catch (\Exception $e) {
    echo "ERROR: " . get_class($e) . "\n";
    echo $e->getMessage() . "\n";
    echo $e->getTraceAsString();
}
