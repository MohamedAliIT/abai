<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\AboutSection;
use Illuminate\Validation\Rule;

class AboutSectionController extends Controller
{
    // Allowed section types
    private const TYPES = [
        'objectives',
        'application',
        'membership_active',
        'membership_associate',
        'membership_honorary',
    ];

    public function index()
    {
        $sections = AboutSection::all()->groupBy('type');
        return inertia('Admin/About', ['sections' => $sections]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'type' => ['required', 'string', Rule::in(self::TYPES)],
            'content' => 'required|array',
        ]);

        AboutSection::create($data);

        return redirect()->route('admin.about.index')->with('success', 'Section created');
    }

    public function update(Request $request, AboutSection $aboutSection)
    {
        $data = $request->validate([
            'content' => 'required|array',
        ]);

        $aboutSection->update($data);

        return back()->with('success', 'Updated successfully');
    }

    public function destroy(AboutSection $aboutSection)
    {
        $aboutSection->delete();

        return back()->with('success', 'Deleted successfully');
    }
}
