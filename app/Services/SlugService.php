<?php

namespace App\Services;

use Illuminate\Support\Str;
use Illuminate\Support\Facades\DB;

class SlugService
{
    /**
     * Generate a base slug from a string (e.g., title).
     */
    public function generateBaseSlug(string $title): string
    {
        $slug = Str::slug($title);
        if (empty($slug)) {
            $slug = 'item-' . time();
        }
        return $slug;
    }

    /**
     * Generate a unique slug for a specific table.
     * Used primarily for migrations and programmatic backfilling.
     */
    public function generateUniqueSlug(string $title, string $table, ?int $ignoreId = null): string
    {
        $slug = $this->generateBaseSlug($title);
        $originalSlug = $slug;
        $counter = 1;

        while (DB::table($table)->where('slug', $slug)->when($ignoreId, fn($q) => $q->where('id', '!=', $ignoreId))->exists()) {
            $slug = $originalSlug . '-' . $counter;
            $counter++;
        }

        return $slug;
    }
}
