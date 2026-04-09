<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

use App\Models\AssociationMember;

class MemberController extends Controller
{


public function join(Request $request)
{
    $request->validate([
        'full_name' => 'required|string|max:255',
        'email' => 'required|email|unique:association_members,email',
        'phone' => 'nullable|string|max:20',
        'reason' => 'nullable|string|max:1000',
    ]);

    AssociationMember::create($request->only('full_name', 'email', 'phone', 'reason'));

    return back()->with('success', 'Your application has been submitted!');
}

}
