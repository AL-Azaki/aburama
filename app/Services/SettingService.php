<?php

namespace App\Services;

use App\Models\Setting;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class SettingService
{
    private const CACHE_KEY = 'app_settings';

    /**
     * Retrieve all settings, cached.
     */
    public function getAllSettings(): array
    {
        return Cache::remember(self::CACHE_KEY, 60 * 60 * 24, function () {
            $settings = Setting::all()->pluck('value', 'key')->toArray();
            
            $mediaService = app(\App\Services\MediaService::class);
            $imageKeys = ['logoUrl', 'faviconUrl', 'ogImageUrl'];
            
            foreach ($imageKeys as $key) {
                if (!empty($settings[$key])) {
                    $settings[$key] = $mediaService->getPublicUrl($settings[$key]);
                }
            }
            
            return $settings;
        });
    }

    /**
     * Update multiple settings.
     */
    public function updateSettings(array $data): void
    {
        $allowedKeys = config('settings.allowed_keys', []);
        $mediaService = app(\App\Services\MediaService::class);
        $imageKeys = ['logoUrl', 'faviconUrl', 'ogImageUrl'];

        DB::beginTransaction();
        try {
            $oldSettings = Setting::whereIn('key', $imageKeys)->pluck('value', 'key')->toArray();

            foreach ($data as $key => $value) {
                if (!in_array($key, $allowedKeys, true)) {
                    throw new \InvalidArgumentException("Invalid setting key attempted: {$key}");
                }
                
                if (in_array($key, $imageKeys) && !empty($value)) {
                    $value = $mediaService->normalizeStoragePath($value);
                }
                
                $this->saveSetting($key, $value);
            }

            DB::commit();

            foreach ($imageKeys as $key) {
                if (isset($data[$key]) && !empty($oldSettings[$key])) {
                    $oldPath = $oldSettings[$key];
                    $newPath = empty($data[$key]) ? null : $mediaService->normalizeStoragePath($data[$key]);
                    if ($oldPath !== $newPath) {
                        $mediaService->deleteMedia($oldPath);
                    }
                }
            }

            $this->refreshCache();
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    /**
     * Save a single setting.
     */
    private function saveSetting(string $key, ?string $value): void
    {
        Setting::updateOrCreate(
            ['key' => $key],
            ['value' => $value]
        );
    }

    /**
     * Refresh the settings cache.
     */
    private function refreshCache(): void
    {
        Cache::forget(self::CACHE_KEY);
        $this->getAllSettings(); // prime the cache immediately
    }
}
