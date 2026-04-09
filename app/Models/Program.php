<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Program extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'title','description','slug','status',
        'starts_at','ends_at','mode','platform','join_url',
        'venue','city','apply_url','thumbnail','brochure',
        'is_featured','is_active','sort_order',
        'contact_email','contact_phone',
    ];

    protected $casts = [
        'title'       => 'array',
        'description' => 'array',
        'starts_at'   => 'datetime',
        'ends_at'     => 'datetime',
        'is_featured' => 'boolean',
        'is_active'   => 'boolean',
        'sort_order'  => 'integer',
    ];

    // ترتيب افتراضي منطقي
    protected static function booted() {
        static::creating(function (Program $p) {
            if (empty($p->slug)) {
                $base = $p->title['en'] ?? $p->title['ar'] ?? Str::random(6);
                $slug = Str::slug($base);
                $i = 1;
                while (static::where('slug', $slug)->exists()) {
                    $slug = Str::slug($base).'-'.(++$i);
                }
                $p->slug = $slug;
            }
        });
    }

    /* Scopes */
    public function scopeActive(Builder $q): Builder { return $q->where('is_active', true); }
    public function scopePublished(Builder $q): Builder { return $q->where('status','published'); }
    public function scopeUpcoming(Builder $q): Builder { return $q->whereNotNull('starts_at')->where('starts_at','>=',now()); }
    public function scopeOrdered(Builder $q): Builder {
        return $q->orderByDesc('is_featured')->orderBy('sort_order')->orderBy('starts_at');
    }
}
