<?php
namespace App\Http\Controllers;

use App\Models\FooterLink;
use Illuminate\Http\Request;
use Inertia\Inertia;

class FooterLinkController extends Controller
{
    public function index()
    {
        return Inertia::render('Admin/FooterLinks', [
            'links' => FooterLink::all(),
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'section' => 'required|array',
            'section.en' => 'required|string|max:255',
            'section.ar' => 'required|string|max:255',
            'label'   => 'required|array',
            'label.en' => 'required|string|max:255',
            'label.ar' => 'required|string|max:255',
            'url'     => 'required|url',
        ]);

        FooterLink::create($request->all());
        return back();
    }

    public function update(Request $request, FooterLink $footerLink)
    {
        $request->validate([
            'section' => 'required|array',
            'section.en' => 'required|string|max:255',
            'section.ar' => 'required|string|max:255',
            'label'   => 'required|array',
            'label.en' => 'required|string|max:255',
            'label.ar' => 'required|string|max:255',
            'url'     => 'required|url',
        ]);

        $footerLink->update($request->all());
        return back();
    }

    public function destroy(FooterLink $footerLink)
    {
        $footerLink->delete();
        return back();
    }
}
