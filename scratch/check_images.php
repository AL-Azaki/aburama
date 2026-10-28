<?php

require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$projects = App\Models\Project::with('images')->get();
foreach ($projects as $p) {
    echo 'ID=' . $p->id . ' title=' . $p->title . ' images=' . $p->images->count() . PHP_EOL;
    foreach ($p->images as $img) {
        echo '  img_id=' . $img->id . ' path=' . $img->image_path . ' primary=' . $img->is_primary . ' sort=' . $img->sort_order . PHP_EOL;
    }
}
