<?php

namespace App\Http\Controllers\Front;

use App\Http\Controllers\Controller;
use App\Models\Policy;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PolicyController extends Controller
{
    public function index(Request $r) {
        $policies = Policy::published()
            ->orderByDesc('published_at')
            ->get(['id','slug','title','published_at']);

        return Inertia::render('Policies/Index', [
            'policies' => $policies,
            'locale'   => app()->getLocale(),
        ]);
    }

    public function show(Request $r, string $slug) {
        $policy = Policy::where('slug', $slug)->published()->firstOrFail();
        return Inertia::render('Policies/Show', [
            'policy' => [
                'id' => $policy->id,
                'slug' => $policy->slug,
                'title'=> $policy->title,
                'body' => $policy->body_array, 
                'published_at' => $policy->published_at,
            ],
            'locale' => app()->getLocale(),
        ]);
    }
}
