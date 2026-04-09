<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletes;

class Resource extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'title','description','link','source','category','tags',
        'is_featured','is_active','sort_order','clicks_count',
        'published_at','thumbnail',
    ];

    protected $casts = [
        'title'        => 'array',
        'description'  => 'array',
        'tags'         => 'array',
        'is_featured'  => 'boolean',
        'is_active'    => 'boolean',
        'sort_order'   => 'integer',
        'published_at' => 'datetime',
    ];

    /* Scopes */
    public function scopeActive(Builder $q): Builder { return $q->where('is_active', true); }
    public function scopeFeatured(Builder $q): Builder { return $q->where('is_featured', true); }
    public function scopeOrdered(Builder $q): Builder {
        return $q->orderByDesc('is_featured')->orderBy('sort_order')->orderByDesc('published_at')->orderByDesc('id');
    }
}
