<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateSettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $allowedKeys = config('settings.allowed_keys', []);
        $rules = [];

        foreach ($allowedKeys as $key) {
            // Apply specific validation rules based on the key type
            if ($key === 'contactEmail') {
                $rules[$key] = ['nullable', 'email', 'max:255'];
            } elseif (in_array($key, ['facebook', 'twitter', 'instagram', 'snapchat', 'tiktok'])) {
                $rules[$key] = ['nullable', 'string', 'max:255'];
            } elseif (in_array($key, ['theme'])) {
                $rules[$key] = ['nullable', 'string', 'in:light,dark'];
            } elseif (in_array($key, [
                'googleEnableReviewButton', 
                'googleEnableUtmTracking',
                'googleAnalyticsEnabled',
                'gtmEnabled',
                'metaPixelEnabled',
                'tiktokPixelEnabled',
                'snapchatPixelEnabled',
                'googleSearchConsoleEnabled'
            ])) {
                $rules[$key] = ['nullable', 'string', 'in:true,false,1,0'];
            } elseif ($key === 'language') {
                $rules[$key] = ['nullable', 'string', 'in:ar,en'];
            } elseif (in_array($key, ['logoUrl', 'faviconUrl', 'ogImageUrl'])) {
                $rules[$key] = ['nullable', 'string', 'max:1000'];
            } elseif (in_array($key, ['companyNameAr', 'companyNameEn', 'siteTitle', 'copyrightText'])) {
                $rules[$key] = ['nullable', 'string', 'max:255'];
            } else {
                $rules[$key] = ['nullable', 'string', 'max:1000'];
            }
        }

        return $rules;
    }
}
