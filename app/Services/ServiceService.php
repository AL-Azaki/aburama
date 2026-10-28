<?php

namespace App\Services;

use App\Models\Service;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;

use App\Models\ServiceImage;

class ServiceService
{
    public function __construct(
        private MediaService $mediaService,
        private SlugService $slugService
    ) {}

    /**
     * Retrieve paginated services or all active services based on condition.
     */
    public function getServices(bool $all = false, int $perPage = 15): LengthAwarePaginator|Collection
    {
        if ($all) {
            return Service::with('images')->where('status', 'active')->get();
        }

        return Service::with('images')->paginate($perPage);
    }

    public function createService(array $data, ?array $images = [], ?string $imageMetadataStr = null): Service
    {
        if (!isset($data['status'])) {
            $data['status'] = 'active';
        }

        $data['slug'] = $this->slugService->generateUniqueSlug($data['title'], 'services');

        $service = Service::create($data);

        $this->syncImages($service, $images, $imageMetadataStr);

        return $service->load('images');
    }

    public function updateService(Service $service, array $data, ?array $images = [], ?string $imageMetadataStr = null): Service
    {
        // Generate new slug only if title changes
        if (isset($data['title']) && $data['title'] !== $service->title) {
            $data['slug'] = $this->slugService->generateUniqueSlug($data['title'], 'services', $service->id);
        }

        $service->update($data);

        $this->syncImages($service, $images, $imageMetadataStr);

        return $service->load('images');
    }

    private function syncImages(Service $service, ?array $files, ?string $metadataStr)
    {
        $metadata = [];
        if ($metadataStr) {
            $metadata = json_decode($metadataStr, true) ?? [];
        }

        $existingImages = $service->images()->get()->keyBy('id');
        $retainedIds = [];

        foreach ($metadata as $item) {
            if (isset($item['id'])) {
                // Update existing image
                $retainedIds[] = $item['id'];
                if ($existingImages->has($item['id'])) {
                    $existingImages[$item['id']]->update([
                        'sort_order' => $item['sort_order'] ?? 0,
                        'is_primary' => $item['is_primary'] ?? false,
                    ]);
                }
            } elseif (isset($item['file_index']) && isset($files[$item['file_index']])) {
                // Upload new image
                $file = $files[$item['file_index']];
                $path = $this->mediaService->uploadImage($file, 'services');
                $service->images()->create([
                    'image_path' => $path,
                    'sort_order' => $item['sort_order'] ?? 0,
                    'is_primary' => $item['is_primary'] ?? false,
                ]);
            }
        }

        // Delete removed images
        $removedImages = $existingImages->except($retainedIds);
        foreach ($removedImages as $img) {
            $this->mediaService->deleteImage($img->image_path);
            $img->delete();
        }
    }

    public function updateStatus(Service $service, string $status): Service
    {
        $service->status = $status;
        $service->save();
        return $service;
    }

    public function deleteService(Service $service): void
    {
        $service->delete();
    }
}
