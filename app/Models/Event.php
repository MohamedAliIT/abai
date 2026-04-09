<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Event extends Model
{
    protected $fillable = [
        'title', 'agenda', 'image', 'date_time',
        'mode', 'platform', 'join_url', 'venue', 'city',
    ];

    protected $casts = [
        'title'  => 'array',
        'agenda' => 'array',
        'date_time' => 'datetime',
    ];
}
