<?php

namespace App\Services;

use App\Models\Project;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class ProjectService
{
    public function __construct(private MediaService $mediaService)
    {
    }

    public function createProject(
        array $data, 
        ?UploadedFile $imageFile, 
        ?UploadedFile $beforeImageFile = null, 
        ?UploadedFile $afterImageFile = null, 
        ?UploadedFile $videoFile = null,
        ?array $images = null,
        ?int $primaryImageIndex = null
    ): Project
    {
        DB::beginTransaction();
        try {
            // Main fallback image_path (if any single image is sent the old way)
            $imagePath = $this->resolveImagePath($data, $imageFile);
            $beforeImagePath = $beforeImageFile ? $this->mediaService->uploadMedia($beforeImageFile, 'projects') : $this->mediaService->normalizeStoragePath($data['before_image_path'] ?? null);
            $afterImagePath = $afterImageFile ? $this->mediaService->uploadMedia($afterImageFile, 'projects') : $this->mediaService->normalizeStoragePath($data['after_image_path'] ?? null);
            $videoPath = $videoFile ? $this->mediaService->uploadMedia($videoFile, 'projects/videos') : $this->mediaService->normalizeStoragePath($data['video_path'] ?? null);
            $videoUrl = !empty($data['video_url']) ? trim($data['video_url']) : null;
            $slug = $this->generateUniqueSlug($data['slug'] ?? $data['title']);

            $project = Project::create([
                'title' => $data['title'],
                'slug' => $slug,
                'category' => $data['category'],
                'location_district' => $data['location_district'] ?? null,
                'description' => $data['description'],
                'challenge_solution_text' => $data['challenge_solution_text'] ?? null,
                'duration' => $data['duration'] ?? null,
                'installed_equipment' => $data['installed_equipment'] ?? null,
                'video_url' => $videoUrl,
                'video_path' => $videoPath,
                'before_image_path' => $beforeImagePath,
                'after_image_path' => $afterImagePath,
                'image_path' => $imagePath,
            ]);

            // Save multiple images
            if (!empty($images) && is_array($images)) {
                // Ensure $images is an array of UploadedFiles
                $validImages = array_filter($images, fn($img) => $img instanceof UploadedFile && $img->isValid());
                foreach (array_values($validImages) as $index => $image) {
                    $path = $this->mediaService->uploadImage($image, 'projects');
                    $project->images()->create([
                        'image_path' => $path,
                        'sort_order' => $index,
                        'is_primary' => $primaryImageIndex !== null && $index == $primaryImageIndex
                    ]);
                }
            }

            // Sync the project's primary image_path based on the images relationship
            $primaryImage = $project->images()->where('is_primary', true)->first() ?? $project->images()->orderBy('sort_order')->first();
            if ($primaryImage) {
                $project->update(['image_path' => $primaryImage->image_path]);
            }
            
            DB::commit();
            return $project->load('images');
        } catch (\Exception $e) {
            DB::rollBack();
            
            $pathsToCleanup = array_filter([
                $imageFile ? ($imagePath ?? null) : null,
                $beforeImageFile ? ($beforeImagePath ?? null) : null,
                $afterImageFile ? ($afterImagePath ?? null) : null,
                $videoFile ? ($videoPath ?? null) : null,
            ]);
            
            foreach ($pathsToCleanup as $path) {
                try {
                    $this->mediaService->deleteMediaOrFail($path);
                } catch (\Exception $cleanupEx) {
                    Log::error("Media cleanup failed during rollback", ['path' => $path, 'error' => $cleanupEx->getMessage()]);
                }
            }
            
            throw $e;
        }
    }

    public function updateProject(
        Project $project, 
        array $data, 
        ?UploadedFile $imageFile, 
        ?UploadedFile $beforeImageFile = null, 
        ?UploadedFile $afterImageFile = null, 
        ?UploadedFile $videoFile = null,
        ?array $images = null,
        ?array $deletedImages = null,
        ?int $primaryImageIndex = null,
        ?int $primaryImageId = null
    ): Project
    {
        $oldImagePath = $project->image_path;
        $oldBeforeImagePath = $project->before_image_path;
        $oldAfterImagePath = $project->after_image_path;
        $oldVideoPath = $project->video_path;

        DB::beginTransaction();
        try {
            // 1. Cover Image
            if ($imageFile) {
                $newImagePath = $this->mediaService->uploadImage($imageFile, 'projects');
            } elseif (array_key_exists('image_url', $data) || array_key_exists('image_path', $data)) {
                $val = $data['image_url'] ?? $data['image_path'] ?? null;
                $newImagePath = $this->mediaService->normalizeStoragePath($val);
            } else {
                $newImagePath = $oldImagePath;
            }

            // 2. Before Image
            if ($beforeImageFile) {
                $beforeImagePath = $this->mediaService->uploadMedia($beforeImageFile, 'projects');
            } elseif (array_key_exists('before_image_path', $data)) {
                $beforeImagePath = $this->mediaService->normalizeStoragePath($data['before_image_path']);
            } else {
                $beforeImagePath = $oldBeforeImagePath;
            }

            // 3. After Image
            if ($afterImageFile) {
                $afterImagePath = $this->mediaService->uploadMedia($afterImageFile, 'projects');
            } elseif (array_key_exists('after_image_path', $data)) {
                $afterImagePath = $this->mediaService->normalizeStoragePath($data['after_image_path']);
            } else {
                $afterImagePath = $oldAfterImagePath;
            }

            // 4. Local Video File
            if ($videoFile) {
                $videoPath = $this->mediaService->uploadMedia($videoFile, 'projects/videos');
            } elseif (array_key_exists('video_path', $data)) {
                $videoPath = $this->mediaService->normalizeStoragePath($data['video_path']);
            } else {
                $videoPath = $oldVideoPath;
            }

            // 5. External Video URL
            if (array_key_exists('video_url', $data)) {
                $videoUrl = !empty($data['video_url']) ? trim($data['video_url']) : null;
            } else {
                $videoUrl = $project->video_url;
            }

            $slug = $this->generateUniqueSlug(
                $data['slug'] ?? $data['title'],
                $project->id);

            $project->update([
                'title' => $data['title'],
                'slug' => $slug,
                'category' => $data['category'],
                'location_district' => $data['location_district'] ?? $project->location_district,
                'description' => $data['description'],
                'challenge_solution_text' => $data['challenge_solution_text'] ?? $project->challenge_solution_text,
                'duration' => $data['duration'] ?? $project->duration,
                'installed_equipment' => array_key_exists('installed_equipment', $data) ? $data['installed_equipment'] : $project->installed_equipment,
                'video_url' => $videoUrl,
                'video_path' => $videoPath,
                'before_image_path' => $beforeImagePath,
                'after_image_path' => $afterImagePath,
                'image_path' => $newImagePath,
            ]);

            if ($deletedImages) {
                $imagesToDelete = $project->images()->whereIn('id', $deletedImages)->get();
                foreach ($imagesToDelete as $img) {
                    $this->mediaService->deleteMedia($img->image_path);
                    $img->delete();
                }
            }

            if ($primaryImageIndex !== null || $primaryImageId !== null) {
                $project->images()->update(['is_primary' => false]);
            }

            if ($primaryImageId !== null) {
                $project->images()->where('id', $primaryImageId)->update(['is_primary' => true]);
            }

            $currentImageCount = $project->images()->max('sort_order') ?? -1;

            if (!empty($images) && is_array($images)) {
                $validImages = array_filter($images, fn($img) => $img instanceof UploadedFile && $img->isValid());
                foreach (array_values($validImages) as $index => $image) {
                    $path = $this->mediaService->uploadImage($image, 'projects');
                    $project->images()->create([
                        'image_path' => $path,
                        'sort_order' => $currentImageCount + 1 + $index,
                        'is_primary' => $primaryImageIndex !== null && $index == $primaryImageIndex
                    ]);
                }
            }

            $primaryImage = $project->images()->where('is_primary', true)->first() ?? $project->images()->orderBy('sort_order')->first();
            $finalImagePath = $primaryImage ? $primaryImage->image_path : $newImagePath;
            $project->update(['image_path' => $finalImagePath]);
            
            DB::commit();

            if ($oldImagePath && $oldImagePath !== $newImagePath && $oldImagePath !== $finalImagePath) {
                // Ensure we don't delete an image path that is still associated with the current project
                $isStillUsed = $project->images()->where('image_path', $oldImagePath)->exists();
                if (!$isStillUsed) {
                    $this->mediaService->deleteMedia($oldImagePath);
                }
            }
            if ($oldBeforeImagePath && $oldBeforeImagePath !== $beforeImagePath) {
                $this->mediaService->deleteMedia($oldBeforeImagePath);
            }
            if ($oldAfterImagePath && $oldAfterImagePath !== $afterImagePath) {
                $this->mediaService->deleteMedia($oldAfterImagePath);
            }
            if ($oldVideoPath && $oldVideoPath !== $videoPath) {
                $this->mediaService->deleteMedia($oldVideoPath);
            }

            return $project->load('images');
        } catch (\Exception $e) {
            DB::rollBack();
            
            $pathsToCleanup = array_filter([
                $imageFile ? ($newImagePath ?? null) : null,
                $beforeImageFile ? ($beforeImagePath ?? null) : null,
                $afterImageFile ? ($afterImagePath ?? null) : null,
                $videoFile ? ($videoPath ?? null) : null,
            ]);
            
            foreach ($pathsToCleanup as $path) {
                try {
                    $this->mediaService->deleteMediaOrFail($path);
                } catch (\Exception $cleanupEx) {
                    Log::error("Media cleanup failed during rollback", ['path' => $path, 'error' => $cleanupEx->getMessage()]);
                }
            }
            
            throw $e;
        }
    }



    public function deleteProject(Project $project): void
    {
        $oldImagePath = $project->image_path;
        $oldBeforeImagePath = $project->before_image_path;
        $oldAfterImagePath = $project->after_image_path;
        $oldVideoPath = $project->video_path;
        $oldVideoUrl = $project->video_url;

        DB::beginTransaction();
        try {
            $project->delete();
            DB::commit();

            if ($oldImagePath) {
                $this->mediaService->deleteMedia($oldImagePath);
            }
            if ($oldBeforeImagePath) {
                $this->mediaService->deleteMedia($oldBeforeImagePath);
            }
            if ($oldAfterImagePath) {
                $this->mediaService->deleteMedia($oldAfterImagePath);
            }
            if ($oldVideoPath) {
                $this->mediaService->deleteMedia($oldVideoPath);
            }
            if ($oldVideoUrl && !filter_var($oldVideoUrl, FILTER_VALIDATE_URL)) {
                $this->mediaService->deleteMedia($oldVideoUrl);
            }
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }
private function resolveImagePath(array $data, ?UploadedFile $imageFile): ?string
    
{
        if ($imageFile) {
            return $this->mediaService->uploadImage($imageFile, 'projects');
        }

        return $this->mediaService->normalizeStoragePath($data['image_url'] ?? $data['image_path'] ?? null);
}
    private function generateUniqueSlug(string $value, ?int $ignoreId = null): string
    
{
        $slug = Str::slug($value);

        if (empty($slug)) {
            $slug = 'project';
    }

        $originalSlug = $slug;
        $counter = 1;

        while (
        Project::when($ignoreId, fn($query) => $query->where('id', '!=', $ignoreId))
        ->where('slug', $slug)
        ->exists()
        ) {
            $slug = $originalSlug . '-' . $counter;
            $counter++;
        }

        return $slug;    }
}