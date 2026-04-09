<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Policy;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Validation\Rule;
use Illuminate\Support\Str;

class PolicyController extends Controller
{

public function index(Request $req) {
    $policies = Policy::query()
        ->latest('id')
        ->get(['id','slug','title','body','status','published_at','created_at','updated_at'])
        ->map(function ($p) {
           
            $body = is_string($p->body) ? json_decode($p->body, true) : ($p->body ?? []);
            if (!is_array($body)) $body = [];
            return [
                'id'            => $p->id,
                'slug'          => $p->slug,
                'title'         => $p->title,         
                'body'          => $body,              
                'status'        => $p->status,
                'published_at'  => $p->published_at,
                'created_at'    => $p->created_at,
                'updated_at'    => $p->updated_at,
            ];
        });

    return Inertia::render('Admin/Policies', [
        'policies' => $policies,
        'locale'   => $req->get('locale', app()->getLocale()),
        'errors'   => session('errors')?->toArray() ?? (object)[],
        'flash'    => ['success' => session('success'), 'error' => session('error')],
    ]);
}

    public function store(Request $r) {
        $data = $this->validateData($r);
        if (empty($data['slug'])) {
            $data['slug'] = Str::slug($data['title']['en'] ?? $data['title']['ar'] ?? Str::random(6));
        }
        if (($data['status'] ?? 'draft') === 'published' && empty($data['published_at'])) {
            $data['published_at'] = now();
        }
        Policy::create($data);
        return back()->with('success', 'Policy created.');
    }

    public function update(Request $r, Policy $policy) {
        $data = $this->validateData($r, $policy->id);
        if (empty($data['slug'])) {
            $data['slug'] = $policy->slug;
        }
        if (($data['status'] ?? 'draft') === 'published' && empty($data['published_at'])) {
            $data['published_at'] = now();
        }
        $policy->update($data);
        return back()->with('success', 'Policy updated.');
    }

    public function destroy(Policy $policy) {
        $policy->delete();
        return back()->with('success', 'Policy deleted.');
    }

    private function validateData(Request $r, $id = null): array {
        $v = $r->validate([
            'slug'  => ['nullable','string','max:180', Rule::unique('policies','slug')->ignore($id)],
            'title' => ['required','array'],
            'title.en' => ['nullable','string','max:255'],
            'title.ar' => ['nullable','string','max:255'],
            'body'  => ['required','array'], 
            'body.en'=> ['nullable','string'],
            'body.ar'=> ['nullable','string'],
            'status'=> ['required', Rule::in(['draft','published'])],
            'published_at' => ['nullable','date'],
            'meta'   => ['nullable','array'],
        ]);
       
        $v['body'] = json_encode($v['body'], JSON_UNESCAPED_UNICODE);
        return $v;
    }
}
