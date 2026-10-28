<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateMarketingCampaignTemplateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'platform' => ['sometimes', 'required', 'string', 'in:google_ads,meta_ads,instagram_ads,tiktok_ads,snapchat_ads,other'],
            'headline' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'cta' => ['nullable', 'string', 'max:255'],
            'keywords' => ['nullable', 'string'],
            'notes' => ['nullable', 'string'],
            'status' => ['boolean'],
        ];
    }
}
