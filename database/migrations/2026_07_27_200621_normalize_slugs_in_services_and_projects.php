<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;
use App\Services\SlugService;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        $slugService = new SlugService();

        // 1. Backfill services
        $services = DB::table('services')->whereNull('slug')->orWhere('slug', '')->get();
        foreach ($services as $service) {
            $slug = $slugService->generateUniqueSlug($service->title, 'services', $service->id);
            DB::table('services')->where('id', $service->id)->update(['slug' => $slug]);
        }

        // 2. Backfill projects
        $projects = DB::table('projects')->whereNull('slug')->orWhere('slug', '')->get();
        foreach ($projects as $project) {
            $slug = $slugService->generateUniqueSlug($project->title, 'projects', $project->id);
            DB::table('projects')->where('id', $project->id)->update(['slug' => $slug]);
        }

        // 3. Enforce NOT NULL
        if (DB::getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE services ALTER COLUMN slug SET NOT NULL');
            DB::statement('ALTER TABLE projects ALTER COLUMN slug SET NOT NULL');
        } else {
            DB::statement('ALTER TABLE services MODIFY slug VARCHAR(255) NOT NULL');
            DB::statement('ALTER TABLE projects MODIFY slug VARCHAR(255) NOT NULL');
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (DB::getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE services ALTER COLUMN slug DROP NOT NULL');
            DB::statement('ALTER TABLE projects ALTER COLUMN slug DROP NOT NULL');
        } else {
            DB::statement('ALTER TABLE services MODIFY slug VARCHAR(255) NULL');
            DB::statement('ALTER TABLE projects MODIFY slug VARCHAR(255) NULL');
        }
    }
};
