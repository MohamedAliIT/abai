<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Event;
use App\Models\Resource;
use Illuminate\Http\Request;
use App\Models\BoardMember;
use App\Models\Program;
use App\Models\Faq;
use App\Models\JoinRequest;
use Inertia\Inertia;
use App\Notifications\JoinRequestStatusNotification;
use Illuminate\Support\Facades\Notification;

use Illuminate\Support\Facades\File;

class AdminController extends Controller
{
    // Dashboard
    public function dashboard() {
        return Inertia::render('Admin/Dashboard', [
            'counts' => [
                'members' => BoardMember::count(),
                'events' => Event::count(),
                'resources' => Resource::count(),
                'requests' => JoinRequest::count(),
            ],
        ]);
    }
    // ---------------------------
    // MEMBERS CRUD
    // ---------------------------
    public function boardMembers()
    {
        $members = BoardMember::latest()->get();
    
        // Match the filename exactly here
        return Inertia::render('Admin/BoardMembers', [
            'members' => $members
        ]);
    }
    

    public function storeBoardMember(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'title' => 'required|string|max:255',
            'image' => 'nullable|image|max:10000',
            'bio' => 'nullable|string',
            'linkedin' => 'nullable|url',
            'x' => 'nullable|url',
            'instagram' => 'nullable|url',
            'facebook' => 'nullable|url',
            'tiktok' => 'nullable|url',
        ]);
    
        $imagePath = null;
        if ($request->hasFile('image')) {
            $filename = time() . '.' . $request->image->getClientOriginalExtension();
            $request->image->move(public_path('images/boardmembers'), $filename);
            $imagePath = 'images/boardmembers/' . $filename;
        }
    
        BoardMember::create([
            'name' => json_decode($request->name, true),
            'title' => json_decode($request->title, true),
            'bio' => json_decode($request->bio, true),
            'image' => $imagePath,
            'linkedin' => $request->linkedin,
            'x' => $request->x,
            'instagram' => $request->instagram,
            'facebook' => $request->facebook,
            'tiktok' => $request->tiktok,
        ]);
    
        return redirect()->back();
    }
    
    
    public function updateBoardMember(Request $request, $id)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'title' => 'required|string|max:255',
            'image' => 'nullable|image|max:10000',
            'bio' => 'nullable|string',
            'linkedin' => 'nullable|url',
            'x' => 'nullable|url',
            'instagram' => 'nullable|url',
            'facebook' => 'nullable|url',
            'tiktok' => 'nullable|url',
        ]);
    
        $member = BoardMember::findOrFail($id);
    
        if ($request->hasFile('image')) {
            $filename = time() . '.' . $request->image->getClientOriginalExtension();
            $request->image->move(public_path('images/boardmembers'), $filename);
            $member->image = 'images/boardmembers/' . $filename;
        }
    
        $member->update([
            'name' => json_decode($request->name, true),
            'title' => json_decode($request->title, true),
            'bio' => json_decode($request->bio, true),
            'linkedin' => $request->linkedin,
            'x' => $request->x,
            'instagram' => $request->instagram,
            'facebook' => $request->facebook,
            'tiktok' => $request->tiktok,
        ]);
    
        return redirect()->back();
    }
       
    public function deleteBoardMember($id)
    {
        BoardMember::findOrFail($id)->delete();
        return redirect()->back();
    }
    // ---------------------------
    // EVENTS CRUD
    // ---------------------------
// ---------------------------
// EVENTS CRUD
// ---------------------------
public function events()
{
    $events = Event::latest()->get();
    return Inertia::render('Admin/Events', ['events' => $events]);
}

public function createEvent(Request $request)
{
    $request->validate([
        'title'        => 'required|array',
        'title.en'     => 'required|string',
        'title.ar'     => 'required|string',
        'agenda'       => 'nullable|array',
        'agenda.en'    => 'nullable|string',
        'agenda.ar'    => 'nullable|string',
        'image'        => 'nullable|image|max:10000',
        'date_time'    => 'required|date',
        'mode'         => 'required|in:online,onsite,mixed',
        'platform'     => 'nullable|in:zoom,teams,meet,webex,custom',
        'join_url'     => 'nullable|url',
        'venue'        => 'nullable|string|max:255',
        'city'         => 'nullable|string|max:120',
    ]);

    if (in_array($request->mode, ['online','mixed'])) {
        $request->validate([
            'platform' => 'required|in:zoom,teams,meet,webex,custom',
            'join_url' => 'required|url',
        ]);
    }
    if (in_array($request->mode, ['onsite','mixed'])) {
        $request->validate([
            'venue' => 'required|string|max:255',
            'city'  => 'required|string|max:120',
        ]);
    }

    $imagePath = null;
    if ($request->hasFile('image')) {
        $filename = time().'.'.$request->image->getClientOriginalExtension();
        $request->image->move(public_path('images/events'), $filename);
        $imagePath = 'images/events/'.$filename;
    }

    Event::create([
        'title'     => $request->title,
        'agenda'    => $request->agenda,
        'image'     => $imagePath,
        'date_time' => $request->date_time,
        'mode'      => $request->mode,
        'platform'  => $request->platform,
        'join_url'  => $request->join_url,
        'venue'     => $request->venue,
        'city'      => $request->city,
    ]);

    return redirect()->back();
}

public function updateEvent(Request $request, $id)
{
    $request->validate([
        'title'        => 'required|array',
        'title.en'     => 'required|string',
        'title.ar'     => 'required|string',
        'agenda'       => 'nullable|array',
        'agenda.en'    => 'nullable|string',
        'agenda.ar'    => 'nullable|string',
        'image'        => 'nullable|image|max:10000',
        'date_time'    => 'required|date',
        'mode'         => 'required|in:online,onsite,mixed',
        'platform'     => 'nullable|in:zoom,teams,meet,webex,custom',
        'join_url'     => 'nullable|url',
        'venue'        => 'nullable|string|max:255',
        'city'         => 'nullable|string|max:120',
    ]);

    if (in_array($request->mode, ['online','mixed'])) {
        $request->validate([
            'platform' => 'required|in:zoom,teams,meet,webex,custom',
            'join_url' => 'required|url',
        ]);
    }
    if (in_array($request->mode, ['onsite','mixed'])) {
        $request->validate([
            'venue' => 'required|string|max:255',
            'city'  => 'required|string|max:120',
        ]);
    }

    $event = Event::findOrFail($id);
    $imagePath = $event->image;

    if ($request->hasFile('image')) {
        if ($event->image && file_exists(public_path($event->image))) {
            @unlink(public_path($event->image));
        }
        $filename = time().'.'.$request->image->getClientOriginalExtension();
        $request->image->move(public_path('images/events'), $filename);
        $imagePath = 'images/events/'.$filename;
    }

    $event->update([
        'title'     => $request->title,
        'agenda'    => $request->agenda,
        'date_time' => $request->date_time,
        'image'     => $imagePath,
        'mode'      => $request->mode,
        'platform'  => $request->platform,
        'join_url'  => $request->join_url,
        'venue'     => $request->venue,
        'city'      => $request->city,
    ]);

    return redirect()->back();
}



// ===========================
// RESOURCES
// ===========================
public function resources()
{
    $resources = \App\Models\Resource::ordered()->get();
    return Inertia::render('Admin/Resources', ['resources' => $resources]);
}

public function createResource(Request $r)
{
    $data = $r->validate([
        'title.en'       => 'required|string|max:255',
        'title.ar'       => 'required|string|max:255',
        'description.en' => 'nullable|string',
        'description.ar' => 'nullable|string',
        'link'           => 'required|url',
        'source'         => 'nullable|string|max:120',
        'category'       => 'nullable|string|max:80',
        'tags'           => 'nullable|array',
        'tags.*'         => 'string|max:40',
        'is_featured'    => 'nullable|boolean',
        'is_active'      => 'nullable|boolean',
        'sort_order'     => 'nullable|integer|min:0',
        'published_at'   => 'nullable|date',
        'thumbnail'      => 'nullable|image|max:10240',
    ]);

    $thumb = null;
    if ($r->hasFile('thumbnail')) {
        $name = time().'_res.'.$r->thumbnail->getClientOriginalExtension();
        $r->thumbnail->move(public_path('uploads/resources'), $name);
        $thumb = 'uploads/resources/'.$name;
    }

    \App\Models\Resource::create([
        'title'        => $r->input('title'),
        'description'  => $r->input('description'),
        'link'         => $r->link,
        'source'       => $r->source,
        'category'     => $r->category,
        'tags'         => $r->tags,
        'is_featured'  => (bool)($r->is_featured ?? false),
        'is_active'    => (bool)($r->is_active ?? true),
        'sort_order'   => (int)($r->sort_order ?? 0),
        'published_at' => $r->published_at,
        'thumbnail'    => $thumb,
    ]);

    return back();
}

public function updateResource(Request $r, $id)
{
    $res = \App\Models\Resource::findOrFail($id);

    $data = $r->validate([
        'title.en'       => 'required|string|max:255',
        'title.ar'       => 'required|string|max:255',
        'description.en' => 'nullable|string',
        'description.ar' => 'nullable|string',
        'link'           => 'required|url',
        'source'         => 'nullable|string|max:120',
        'category'       => 'nullable|string|max:80',
        'tags'           => 'nullable|array',
        'tags.*'         => 'string|max:40',
        'is_featured'    => 'nullable|boolean',
        'is_active'      => 'nullable|boolean',
        'sort_order'     => 'nullable|integer|min:0',
        'published_at'   => 'nullable|date',
        'thumbnail'      => 'nullable|image|max:10240',
    ]);

    $thumb = $res->thumbnail;
    if ($r->hasFile('thumbnail')) {
        if ($thumb && file_exists(public_path($thumb))) @unlink(public_path($thumb));
        $name = time().'_res.'.$r->thumbnail->getClientOriginalExtension();
        $r->thumbnail->move(public_path('uploads/resources'), $name);
        $thumb = 'uploads/resources/'.$name;
    }

    $res->update([
        'title'        => $r->input('title'),
        'description'  => $r->input('description'),
        'link'         => $r->link,
        'source'       => $r->source,
        'category'     => $r->category,
        'tags'         => $r->tags,
        'is_featured'  => (bool)($r->is_featured ?? $res->is_featured),
        'is_active'    => (bool)($r->is_active ?? $res->is_active),
        'sort_order'   => (int)($r->sort_order ?? $res->sort_order),
        'published_at' => $r->published_at,
        'thumbnail'    => $thumb,
    ]);

    return back();
}

    
    public function deleteResource($id)
    {
        Resource::findOrFail($id)->delete();
        return redirect()->back();
    }
    




// ===========================
// PROGRAMS
// ===========================
public function programs() {
    $programs = \App\Models\Program::ordered()->get();
    return Inertia::render('Admin/Programs', ['programs' => $programs]);
}

public function createProgram(Request $r) {
    $data = $r->validate([
        'title.en'        => 'required|string|max:255',
        'title.ar'        => 'required|string|max:255',
        'description.en'  => 'nullable|string',
        'description.ar'  => 'nullable|string',

        'status'          => 'nullable|in:draft,published,archived',
        'starts_at'       => 'nullable|date',
        'ends_at'         => 'nullable|date|after_or_equal:starts_at',
        'mode'            => 'nullable|in:online,onsite,mixed',
        'platform'        => 'nullable|in:zoom,teams,meet,webex,custom',
        'join_url'        => 'nullable|url',
        'venue'           => 'nullable|string|max:255',
        'city'            => 'nullable|string|max:120',

        'apply_url'       => 'nullable|url',
        'contact_email'   => 'nullable|email',
        'contact_phone'   => 'nullable|string|max:40',

        'is_featured'     => 'nullable|boolean',
        'is_active'       => 'nullable|boolean',
        'sort_order'      => 'nullable|integer|min:0',

        'thumbnail'       => 'nullable|image|max:20480', // 20MB
        'brochure'        => 'nullable|file|mimes:pdf,doc,docx|max:51200', // 50MB
    ]);

    // شرطية بسيطة: لو Online/Mixed لازم join_url
    if (in_array($r->mode, ['online','mixed'])) {
        $r->validate(['join_url' => 'required|url']);
    }

    // رفع الملفات
    $thumb = null; $brochure = null;
    if ($r->hasFile('thumbnail')) {
        $name = time().'_thumb.'.$r->thumbnail->getClientOriginalExtension();
        $r->thumbnail->move(public_path('uploads/programs'), $name);
        $thumb = 'uploads/programs/'.$name;
    }
    if ($r->hasFile('brochure')) {
        $name = time().'_brochure.'.$r->brochure->getClientOriginalExtension();
        $r->brochure->move(public_path('uploads/programs'), $name);
        $brochure = 'uploads/programs/'.$name;
    }

    \App\Models\Program::create([
        'title'         => $r->input('title'),
        'description'   => $r->input('description'),
        'status'        => $r->status ?? 'draft',
        'starts_at'     => $r->starts_at,
        'ends_at'       => $r->ends_at,
        'mode'          => $r->mode,
        'platform'      => $r->platform,
        'join_url'      => $r->join_url,
        'venue'         => $r->venue,
        'city'          => $r->city,
        'apply_url'     => $r->apply_url,
        'contact_email' => $r->contact_email,
        'contact_phone' => $r->contact_phone,
        'is_featured'   => (bool)($r->is_featured ?? false),
        'is_active'     => (bool)($r->is_active ?? true),
        'sort_order'    => (int)($r->sort_order ?? 0),
        'thumbnail'     => $thumb,
        'brochure'      => $brochure,
    ]);

    return back();
}

public function updateProgram(Request $r, $id) {
    $p = \App\Models\Program::findOrFail($id);

    $data = $r->validate([
        'title.en'        => 'required|string|max:255',
        'title.ar'        => 'required|string|max:255',
        'description.en'  => 'nullable|string',
        'description.ar'  => 'nullable|string',

        'status'          => 'nullable|in:draft,published,archived',
        'starts_at'       => 'nullable|date',
        'ends_at'         => 'nullable|date|after_or_equal:starts_at',
        'mode'            => 'nullable|in:online,onsite,mixed',
        'platform'        => 'nullable|in:zoom,teams,meet,webex,custom',
        'join_url'        => 'nullable|url',
        'venue'           => 'nullable|string|max:255',
        'city'            => 'nullable|string|max:120',

        'apply_url'       => 'nullable|url',
        'contact_email'   => 'nullable|email',
        'contact_phone'   => 'nullable|string|max:40',

        'is_featured'     => 'nullable|boolean',
        'is_active'       => 'nullable|boolean',
        'sort_order'      => 'nullable|integer|min:0',

        'thumbnail'       => 'nullable|image|max:20480',
        'brochure'        => 'nullable|file|mimes:pdf,doc,docx|max:51200',
    ]);

    if (in_array($r->mode, ['online','mixed'])) {
        $r->validate(['join_url' => 'required|url']);
    }

    $thumb = $p->thumbnail;
    $brochure = $p->brochure;

    if ($r->hasFile('thumbnail')) {
        if ($thumb && file_exists(public_path($thumb))) @unlink(public_path($thumb));
        $name = time().'_thumb.'.$r->thumbnail->getClientOriginalExtension();
        $r->thumbnail->move(public_path('uploads/programs'), $name);
        $thumb = 'uploads/programs/'.$name;
    }
    if ($r->hasFile('brochure')) {
        if ($brochure && file_exists(public_path($brochure))) @unlink(public_path($brochure));
        $name = time().'_brochure.'.$r->brochure->getClientOriginalExtension();
        $r->brochure->move(public_path('uploads/programs'), $name);
        $brochure = 'uploads/programs/'.$name;
    }

    $p->update([
        'title'         => $r->input('title'),
        'description'   => $r->input('description'),
        'status'        => $r->status ?? $p->status,
        'starts_at'     => $r->starts_at,
        'ends_at'       => $r->ends_at,
        'mode'          => $r->mode,
        'platform'      => $r->platform,
        'join_url'      => $r->join_url,
        'venue'         => $r->venue,
        'city'          => $r->city,
        'apply_url'     => $r->apply_url,
        'contact_email' => $r->contact_email,
        'contact_phone' => $r->contact_phone,
        'is_featured'   => (bool)($r->is_featured ?? $p->is_featured),
        'is_active'     => (bool)($r->is_active ?? $p->is_active),
        'sort_order'    => (int)($r->sort_order ?? $p->sort_order),
        'thumbnail'     => $thumb,
        'brochure'      => $brochure,
    ]);

    return back();
}

    
    
    public function deleteProgram($id) {
        Program::findOrFail($id)->delete();
        return redirect()->back();
    }

public function faqs()
{
    return Inertia::render('Admin/Faqs', [
        'faqs'   => Faq::latest()->get(),
        'locale' => app()->getLocale(),
    ]);
}

public function storeFaq(Request $r)
{
    $data = $r->validate([
        'question.en' => 'required|string|max:1000',
        'question.ar' => 'required|string|max:2000',
        'answer.en'   => 'required|string',
        'answer.ar'   => 'required|string',
    ]);
    Faq::create($data);
    return back();
}

public function updateFaq(Request $r, Faq $faq)
{
    $data = $r->validate([
        'question.en' => 'required|string|max:1000',
        'question.ar' => 'required|string|max:2000',
        'answer.en'   => 'required|string',
        'answer.ar'   => 'required|string',
    ]);
    $faq->update($data);
    return back();
}

public function deleteFaq(Faq $faq)
{
    $faq->delete();
    return back();
}

    
    


public function joinRequests()
{
    $requests = JoinRequest::latest()->with('nationality')->get(); // eager load if needed
    return Inertia::render('Admin/JoinRequests', [
        'requests' => $requests,
    ]);
}

public function approveJoinRequest(Request $request, $id)
{
    $joinRequest = JoinRequest::findOrFail($id);
    $joinRequest->status = JoinRequest::STATUS_APPROVED;
    $joinRequest->admin_comment = $request->admin_comment ?? null;
    $joinRequest->save();

    $joinRequest->notify(new JoinRequestStatusNotification('approved', $joinRequest->admin_comment));

    return back()->with('success', 'Approved and email sent.');
}

public function rejectJoinRequest(Request $request, $id)
{
    $request->validate([
        'admin_comment' => 'nullable|string|max:1000',
    ]);

    $joinRequest = JoinRequest::findOrFail($id);
    $joinRequest->status = JoinRequest::STATUS_REJECTED;
    $joinRequest->admin_comment = $request->admin_comment;
    $joinRequest->save();

    $joinRequest->notify(new JoinRequestStatusNotification('rejected', $joinRequest->admin_comment));

    return redirect()->back()->with('success', 'Request rejected and email sent.');
}



public function deleteJoinRequest($id)
{
    $request = JoinRequest::findOrFail($id);

    // Fields that may contain file paths
    $fileFields = [
        'passport', 'emirates_id', 'family_book', 'residency_visa',
        'academic', 'fee_proof', 'photo', 'experience', 'other_docs'
    ];

    foreach ($fileFields as $field) {
        if (!empty($request->$field)) {
            $filePath = public_path($request->$field);
            if (File::exists($filePath)) {
                File::delete($filePath);
            }
        }
    }

    $request->delete();

    return redirect()->back()->with('success', 'Join request deleted.');
}

    
    
    
}
