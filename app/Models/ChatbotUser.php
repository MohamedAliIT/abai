<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Contracts\Auth\CanResetPassword;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Auth\Passwords\CanResetPassword as CanResetPasswordTrait;

class ChatbotUser extends Authenticatable implements CanResetPassword
{
    use HasApiTokens,HasFactory, CanResetPasswordTrait, Notifiable;

    protected $table = 'chatbot_users';

    protected $fillable = ['name', 'email', 'password', 'accept_policy'];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'password' => 'hashed',
    ];

    public function messages() {
        return $this->hasMany(Message::class);
    }
}
