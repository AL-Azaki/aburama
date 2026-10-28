<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\MarketingCampaignTemplate;

class MarketingCampaignTemplateSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $templates = [
            [
                'name' => 'حملة البحث - أبو راما',
                'platform' => 'google_ads',
                'headline' => 'حلول أعمال متكاملة | أبو راما',
                'description' => 'ابدأ رحلة نجاحك مع خدماتنا المتميزة. فريق خبراء جاهز لدعم مشروعك وتطوير أعمالك بأحدث التقنيات. احجز استشارتك المجانية اليوم.',
                'cta' => 'احجز استشارتك',
                'keywords' => 'استشارات أعمال, تطوير مشاريع, حلول تقنية, أبو راما',
                'notes' => "الهدف: زيادة العملاء المحتملين (Lead Generation)\nالاستخدام الموصى به: حملات البحث للأشخاص الذين يبحثون عن خدمات الأعمال",
                'status' => true,
            ],
            [
                'name' => 'إعلان تفاعل - خدماتنا',
                'platform' => 'meta_ads',
                'headline' => 'هل تبحث عن شريك لنجاح مشروعك؟',
                'description' => 'في أبو راما، نقدم لك حلولاً مصممة خصيصاً لتناسب احتياجات أعمالك. من التخطيط إلى التنفيذ، نحن معك خطوة بخطوة. تعرف على خدماتنا واكتشف كيف يمكننا مساعدتك.',
                'cta' => 'تعرف على المزيد',
                'keywords' => 'نجاح, مشاريع, خدمات, استشارات',
                'notes' => "الهدف: زيادة الوعي بالعلامة التجارية والتفاعل\nالاستخدام الموصى به: حملات إعادة الاستهداف أو استهداف جماهير جديدة مهتمة بالأعمال",
                'status' => true,
            ],
            [
                'name' => 'قصة انستقرام - عرض خاص',
                'platform' => 'instagram_ads',
                'headline' => 'طور أعمالك الآن!',
                'description' => 'لا تدع الفرصة تفوتك. احصل على استشارة استراتيجية مجانية لمشروعك عند تواصلك معنا اليوم. اسحب الشاشة للأعلى!',
                'cta' => 'تواصل معنا',
                'keywords' => 'عروض, استشارة مجانية',
                'notes' => "الهدف: تحويل مباشر (Conversion)\nالاستخدام الموصى به: إعلانات القصص (Stories) لجذب الانتباه السريع والتفاعل المباشر",
                'status' => true,
            ],
            [
                'name' => 'فيديو تيك توك - خلف الكواليس',
                'platform' => 'tiktok_ads',
                'headline' => 'سر النجاح في المشاريع الجديدة',
                'description' => 'اكتشف كيف نساعد عملائنا على تحقيق أهدافهم. انضم إلى عائلة أبو راما وابدأ قصة نجاحك. الرابط في البايو!',
                'cta' => 'اشترك الآن',
                'keywords' => 'نجاح, مشاريع, تطوير, أعمال',
                'notes' => "الهدف: جلب زيارات للموقع (Traffic)\nالاستخدام الموصى به: فيديوهات قصيرة وعفوية تتناسب مع طبيعة المنصة وتوجهها الشبابي",
                'status' => true,
            ],
            [
                'name' => 'سناب شات - إعلان ترويجي',
                'platform' => 'snapchat_ads',
                'headline' => 'عرض حصري لرواد الأعمال',
                'description' => 'خصم حصري على خدماتنا الاستشارية لفترة محدودة. ارفع الشاشة واحصل على العرض قبل انتهائه!',
                'cta' => 'احصل على العرض',
                'keywords' => 'عروض, استشارات, خصم',
                'notes' => "الهدف: المبيعات أو الاشتراكات السريعة\nالاستخدام الموصى به: الإعلانات المفاجئة وذات الوقت المحدود (FOMO) لزيادة التحويل الفوري",
                'status' => true,
            ],
        ];

        foreach ($templates as $template) {
            // Check if template already exists to avoid duplication if seeder is run multiple times
            if (!MarketingCampaignTemplate::where('name', $template['name'])->exists()) {
                MarketingCampaignTemplate::create($template);
            }
        }
    }
}

