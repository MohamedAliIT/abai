<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Message extends Model
{
    use HasFactory;

    protected $fillable = ['chatbot_user_id', 'content', 'is_bot'];

    public function user()
    {
        return $this->belongsTo(ChatbotUser::class, 'chatbot_user_id');
    }
}
