<?php

namespace App\Console\Commands;

use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('services:assign-categories')]
#[Description('Backfill categories for existing services and projects using stable keys')]
class AssignCategoriesCommand extends Command
{
    /**
     * Execute the console command.
     */
    public function handle()
    {
        // 1. Backfill Services
        $this->info('Backfilling Services...');
        $serviceMap = [
            1 => 'cctv',
            2 => 'smart-home',
            3 => 'networks',
            4 => 'electrical',
            5 => 'access-control',
            6 => 'access-control',
            7 => 'access-control',
            8 => 'electrical'
        ];

        foreach ($serviceMap as $id => $categoryKey) {
            \App\Models\Service::where('id', $id)->update(['category' => $categoryKey]);
        }
        $this->info('Services backfilled.');

        // 2. Backfill Projects (convert from Arabic display names to stable keys)
        $this->info('Backfilling Projects...');
        $projectMap = [
            'كهرباء' => 'electrical',
            'شبكات' => 'networks',
            'كاميرات مراقبة' => 'cctv',
            'أنظمة مراقبة' => 'cctv', // or 'access-control' / 'surveillance'
            'منازل ذكية' => 'smart-home',
            'ديكور وإنارة' => 'lighting',
            'سباكة' => 'plumbing',
            'صيانة' => 'maintenance'
        ];

        $projects = \App\Models\Project::all();
        foreach ($projects as $project) {
            if (isset($projectMap[$project->category])) {
                $project->update(['category' => $projectMap[$project->category]]);
            }
        }
        $this->info('Projects backfilled.');
    }
}
