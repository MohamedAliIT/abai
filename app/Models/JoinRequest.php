<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Notifications\Notifiable; // ✅ Add this

class JoinRequest extends Model
{
    use Notifiable; // ✅ Add this line

    const STATUS_PENDING = 'pending';
    const STATUS_APPROVED = 'approved';
    const STATUS_REJECTED = 'rejected';

    protected $fillable = [
        'name',
        'email',
        'message',
        'status',
        'membership_type',
        'passport',
        'emirates_id',
        'family_book',
        'residency_visa',
        'academic',
        'fee_proof',
        'photo',
        'experience',
        'other_docs',
        'nationality_id',
        'admin_comment', // if you've added this
    ];

    public function nationality()
{
    return $this->belongsTo(Nationality::class);
}

}
