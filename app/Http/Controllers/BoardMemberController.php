<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\BoardMember;
use Inertia\Inertia;
use Illuminate\Support\Facades\App;
class BoardMemberController extends Controller
{
    

    public function index()
    {
        $locale = App::getLocale();
    
        $members = BoardMember::all()->map(function ($member) use ($locale) {
            return [
                'id' => $member->id,
                'name' => $member->getTranslations('name'),
                'title' => $member->getTranslations('title'),
                'bio' => $member->getTranslations('bio'),
                'image' => $member->image,
                'linkedin' => $member->linkedin,
                'x' => $member->x,
                'instagram' => $member->instagram,
                'facebook' => $member->facebook,
                'tiktok' => $member->tiktok,
            ];
        });
    
        return Inertia::render('BoardMembers', [
            'members' => $members,
            'locale' => $locale,
        ]);
    }
    
}
