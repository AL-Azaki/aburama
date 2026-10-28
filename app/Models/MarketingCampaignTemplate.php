<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MarketingCampaignTemplate extends Model
{
    protected $fillable = [
        'name',
        'platform',
        'headline',
        'description',
        'cta',
        'keywords',
        'notes',
        'status',
    ];

    protected $casts = [
        'status' => 'boolean',
    ];
}
