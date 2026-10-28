<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ServiceResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $mediaService = app(\App\Services\MediaService::class);
        
        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug,
            'category' => $this->category,
            'description' => $this->description,
            'starting_price' => $this->starting_price,
            'status' => $this->status,
            'images' => $this->images->map(function ($img) use ($mediaService) {
                return [
                    'id' => $img->id,
                    'image_path' => $img->image_path,
                    'url' => $mediaService->getPublicUrl($img->image_path),
                    'sort_order' => $img->sort_order,
                    'is_primary' => $img->is_primary,
                ];
            }),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
