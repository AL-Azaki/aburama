<?php
\ = \App\Models\Project::first();
if (!\) {
    \ = \App\Models\Project::create([
        'title' => 'Test', 'slug' => 'test', 'category' => 'test', 'description' => 'test',
    ]);
}
try {
    \ = app(\App\Services\ProjectService::class);
    \->updateProject(\, ['title' => 'Updated Title', 'slug' => 'test', 'category' => 'test', 'description' => 'test'], null);
    echo 'Success';
} catch (\Throwable \) {
    echo 'Error: ' . \->getMessage() . ' in ' . \->getFile() . ':' . \->getLine();
}

