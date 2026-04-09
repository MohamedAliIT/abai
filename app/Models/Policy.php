<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Arr;

class Policy extends Model
{
    protected $fillable = ['slug','title','body','status','published_at','meta'];

    protected $casts = [
        'title' => 'array',
        'meta'  => 'array',
        // body محفوظ كنص JSON، نُحوّله يدويا بالـ accessors:
    ];

    protected $appends = ['body_array'];

    public function getBodyArrayAttribute(): array {
        $raw = $this->attributes['body'] ?? '{}';
        $arr = json_decode($raw, true);
        return is_array($arr) ? $arr : [];
    }

    public function setBodyAttribute($value): void {
        // يقبل array أو string JSON
        if (is_array($value)) {
            $this->attributes['body'] = json_encode($value, JSON_UNESCAPED_UNICODE);
        } else {
            $this->attributes['body'] = $value;
        }
    }

    public function scopePublished($q) { return $q->where('status','published'); }

    public function publish(): void {
        $this->status = 'published';
        $this->published_at = now();
        $this->save();
    }
}
