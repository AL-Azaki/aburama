<?php
require dirname(__DIR__).'/vendor/autoload.php';
$app = require_once dirname(__DIR__).'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use App\Http\Controllers\Api\ProjectController;
use App\Http\Requests\UpdateProjectRequest;
use App\Models\Project;

try {
    $project = Project::first();
    if (!$project) {
        $project = Project::create([
            'title' => 'Test',
            'slug' => 'test-1',
            'category' => 'test',
            'description' => 'test'
        ]);
    }

    $request = UpdateProjectRequest::create('/api/projects/' . $project->id, 'POST', [
        '_method' => 'PUT',
        'title' => 'Test API Updated',
        'slug' => $project->slug,
        'category' => 'test',
        'description' => 'test api desc',
    ]);
    
    // Bypass authorization for testing
    $request->setContainer($app);
    
    // Setup validator manually for the request
    $validator = app('validator')->make($request->all(), (new UpdateProjectRequest())->rules());
    $request->setValidator($validator);

    // Mock Route
    $request->setRouteResolver(function () use ($request, $project) {
        $route = new \Illuminate\Routing\Route('PUT', 'api/projects/{id}', ['uses' => 'ProjectController@update']);
        $route->bind($request);
        $route->setParameter('id', (string)$project->id);
        return $route;
    });

    $controller = app(ProjectController::class);
    $response = $controller->update($request, $project->id);
    
    echo "Response Status: " . $response->getStatusCode() . "\n";
    echo $response->getContent();
} catch (\Exception $e) {
    echo "ERROR: " . get_class($e) . "\n";
    echo $e->getMessage() . "\n";
    echo $e->getTraceAsString();
} catch (\Error $e) {
    echo "FATAL ERROR: " . get_class($e) . "\n";
    echo $e->getMessage() . "\n";
    echo $e->getTraceAsString();
}
