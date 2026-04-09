<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Spatie\Translatable\HasTranslations;

class BoardMember extends Model
{
    use HasTranslations;
    protected $fillable = [
        'name', 'title', 'bio', 'image',
        'linkedin', 'x', 'instagram', 'facebook', 'tiktok'
    ];

    public $translatable = ['name', 'title', 'bio'];


}
