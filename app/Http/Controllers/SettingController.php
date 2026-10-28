<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Services\SettingService;
use App\Http\Requests\UpdateSettingsRequest;
use App\Traits\ApiResponse;

class SettingController extends Controller
{
    use ApiResponse;

    public function __construct(private SettingService $settingService)
    {
    }

    public function index()
    {
        $settings = $this->settingService->getAllSettings();
        
        return $this->success($settings, 'تم جلب الإعدادات بنجاح');
    }

    public function update(UpdateSettingsRequest $request)
    {
        $data = $request->validated();
        
        $this->settingService->updateSettings($data);

        return $this->success(null, 'تم حفظ الإعدادات بنجاح');
    }

    public function uploadMedia(Request $request)
    {
        $request->validate([
            'image' => 'required|file|mimes:png,jpg,jpeg,webp,svg|max:5120',
        ], [
            'image.max' => 'يجب أن لا يتجاوز حجم الصورة 5 ميجابايت',
            'image.mimes' => 'صيغة الملف غير مدعومة. الصيغ المدعومة: PNG, JPG, JPEG, WEBP, SVG',
        ]);

        $mediaService = app(\App\Services\MediaService::class);
        $path = $mediaService->uploadImage($request->file('image'), 'brand');
        
        // Return full absolute URL to frontend for preview, but frontend should save the path or URL
        $url = $mediaService->getPublicUrl($path);

        return $this->success(['url' => $url, 'path' => $path], 'تم رفع الصورة بنجاح');
    }
}
