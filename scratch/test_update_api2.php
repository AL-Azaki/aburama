<?php
require dirname(__DIR__).'/vendor/autoload.php';
$app = require_once dirname(__DIR__).'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Http\Request;
use App\Http\Controllers\Api\ProjectController;
use App\Http\Requests\UpdateProjectRequest;
use App\Models\Project;

try {
    $project = Project::with('images')->first();
    if (!$project || $project->images->count() === 0) {
        $project = Project::create([
            'title' => 'Test',
            'slug' => 'test-1-'.time(),
            'category' => 'test',
            'description' => 'test'
        ]);
        $project->images()->create(['image_path' => 'test1.jpg', 'sort_order' => 0, 'is_primary' => true]);
        $project->images()->create(['image_path' => 'test2.jpg', 'sort_order' => 1, 'is_primary' => false]);
        $project->load('images');
    }

    $request = UpdateProjectRequest::create('/api/projects/' . $project->id, 'POST', [
        '_method' => 'PUT',
        'title' => 'Test API Updated',
        'slug' => 'test-api-updated-'.time(),
        'category' => 'test',
        'description' => 'test api desc',
        'primary_image_id' => $project->images->last()->id,
        'primary_image_index' => 1,
    ]);
    
    $request->setContainer($app);
    $validator = app('validator')->make($request->all(), (new UpdateProjectRequest())->rules());
    $request->setValidator($validator);

    $request->setRouteResolver(function () use ($request, $project) {
        $route = new \Illuminate\Routing\Route('PUT', 'api/projects/{id}', ['uses' => 'ProjectController@update']);
        $route->bind($request);
        $route->setParameter('id', (string)$project->id);
        return $route;
    });

    $controller = app(ProjectController::class);
    $response = $controller->update($request, $project->id);
    
    echo "Response Status: " . $response->getStatusCode() . "\n";
} catch (\Exception $e) {
    echo "ERROR: " . get_class($e) . "\n";
    echo $e->getMessage() . "\n";
} catch (\Error $e) {
    echo "FATAL ERROR: " . get_class($e) . "\n";
    echo $e->getMessage() . "\n";
}
