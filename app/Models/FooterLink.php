<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class FooterLink extends Model
{
    protected $fillable = ['section', 'label', 'url'];

    /* Tell Eloquent: “store these as JSON, return as array” */
    protected $casts = [
        'section' => 'array',
        'label'   => 'array',
    ];
}
