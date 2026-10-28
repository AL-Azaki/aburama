<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MarketingCampaignTemplate;
use App\Http\Requests\StoreMarketingCampaignTemplateRequest;
use App\Http\Requests\UpdateMarketingCampaignTemplateRequest;
use App\Traits\ApiResponse;

class MarketingCampaignTemplateController extends Controller
{
    use ApiResponse;

    public function index()
    {
        $templates = MarketingCampaignTemplate::orderBy('created_at', 'desc')->get();
        return $this->success($templates, 'تم جلب القوالب بنجاح');
    }

    public function seed()
    {
        \Illuminate\Support\Facades\Artisan::call('db:seed', [
            '--class' => 'MarketingCampaignTemplateSeeder',
            '--force' => true
        ]);
        return $this->success(null, 'تم تحميل القوالب الافتراضية بنجاح');
    }

    public function store(StoreMarketingCampaignTemplateRequest $request)
    {
        $template = MarketingCampaignTemplate::create($request->validated());
        return $this->success($template, 'تم إنشاء القالب بنجاح', 201);
    }

    public function update(UpdateMarketingCampaignTemplateRequest $request, $id)
    {
        $template = MarketingCampaignTemplate::find($id);

        if (!$template) {
            return $this->error('القالب غير موجود', 404);
        }

        $template->update($request->validated());
        return $this->success($template, 'تم تحديث القالب بنجاح');
    }

    public function destroy($id)
    {
        $template = MarketingCampaignTemplate::find($id);

        if (!$template) {
            return $this->error('القالب غير موجود', 404);
        }

        $template->delete();
        return $this->success(null, 'تم حذف القالب بنجاح');
    }
}
