<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Models\Faq;
use App\Models\Program;
use App\Models\Resource;
use App\Models\Nationality;
use App\Models\AboutSection;
use Inertia\Inertia;
use App\Models\JoinRequest;
use Illuminate\Http\Request;
use App\Notifications\NewJoinRequestNotification;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Route;
use App\Services\EventbriteService;
use Carbon\Carbon;
class HomeController extends Controller
{
    public function index()
    {
        return Inertia::render('Welcome', [
            'faqs' => Faq::latest()->get(),
            'locale' => app()->getLocale(),
            'currentRouteName' => Route::currentRouteName(),
        ]);
    }

    public function about()
    {
        return Inertia::render('About', [
            'locale' => app()->getLocale(),
            'currentRouteName' => Route::currentRouteName(),
            'aboutSections' => AboutSection::all()->groupBy('type'),
        ]);
    }

    public function boardMembers()
    {
        return Inertia::render('BoardMembers', [
            'locale' => app()->getLocale(),
            'currentRouteName' => Route::currentRouteName(),
        ]);
    }

    public function programs()
    {
        return Inertia::render('Programs', [
            'programs' => Program::all(),
            'locale' => app()->getLocale(),
            'currentRouteName' => Route::currentRouteName(),
        ]);
    }


public function events(EventbriteService $eb)
{
    $locale = app()->getLocale();

    /* 1) Events من قاعدة بياناتك (مع كل الحقول المطلوبة للفرونت) */
    $local = Event::where('date_time', '>=', now())
        ->orderBy('date_time')
        ->get()
        ->map(function ($e) use ($locale) {
            // اسم متعدد اللغات: قد يكون مصفوفة أو نص
            $name = '';
            if (is_array($e->title)) {
                $name = $e->title[$locale] ?? ($e->title['en'] ?? ($e->title['ar'] ?? ''));
            } else {
                $name = (string) $e->title;
            }

            // مسار الصورة النهائي
            $img = null;
            if (!empty($e->image)) {
                $img = \Illuminate\Support\Str::startsWith($e->image, 'images/')
                    ? asset($e->image)
                    : asset('images/events/' . ltrim($e->image, '/'));
            }

            return [
                'id'       => "local-{$e->id}",
                'name'     => $name,
                'url'      => null,                    // صفحة تفاصيل (إن وجدت لاحقًا)
                'start'    => $e->date_time,
                'end'      => $e->end_time ?? $e->date_time,
                'image'    => $img,
                // الحقول التي يحتاجها الفرونت للفلترة والعرض:
                'mode'     => $e->mode,                // 'online' | 'onsite' | 'mixed'
                'platform' => $e->platform,            // 'zoom' | 'teams' | 'meet' | 'webex' | 'custom'
                'join_url' => $e->join_url,
                'venue'    => $e->venue,
                'city'     => $e->city,
                'source'   => 'local',
            ];
        });

    /* 2) Events من Eventbrite (اختياريًا نملأ mode/… إن توفرت بيانات واضحة) */
    $external = collect(
            $eb->myEvents([
                'expand'    => 'venue,logo',
                'page_size' => 50,
            ])
        )
        ->filter(fn ($ev) => \Carbon\Carbon::parse($ev['start']['local'])->isFuture())
        ->map(function ($ev) {
            $city  = $ev['venue']['address']['city'] ?? '';
            $image = $ev['logo']['url'] ?? null;

            // تخمين وضع الفعالية: إن كانت Online بوضوح من المنصة، وإلا حضوري إن وُجدت مدينة
            $mode = '';
            if (!empty($ev['online_event'])) {
                $mode = 'online';
            } elseif (!empty($city)) {
                $mode = 'onsite';
            }

            return [
                'id'       => "eb-{$ev['id']}",
                'name'     => $ev['name']['text'] ?? '',
                'url'      => $ev['url'] ?? null,
                'start'    => $ev['start']['local'],
                'end'      => $ev['end']['local'],
                'image'    => $image,
                'city'     => $city,
                // حقول توافق واجهة العرض:
                'mode'     => $mode,
                'platform' => null,
                'join_url' => null,    // Eventbrite لا يعطينا رابط منصة الاجتماع مباشرة بشكل موحّد
                'venue'    => null,
                'source'   => 'eventbrite',
            ];
        });

    /* 3) دمج + ترتيب */
    $events = $local->merge($external)->sortBy('start')->values();

    /* 4) تمرير إلى React */
    return Inertia::render('Events', [
        'events'           => $events,
        'locale'           => $locale,
        'currentRouteName' => \Illuminate\Support\Facades\Route::currentRouteName(),
    ]);
}




    public function joinForm()
    {
        return Inertia::render('JoinUs', [
            'nationalities' => Nationality::orderBy('name')->get(),
            'locale' => app()->getLocale(),
            'currentRouteName' => Route::currentRouteName(),
        ]);
    }

    public function join(Request $request)
    {
        $uaeId = Nationality::where('name', 'United Arab Emirates')->value('id');

        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'message' => 'nullable|string|max:1000',
            'nationality_id' => 'required|exists:nationalities,id',
            'membership_type' => 'required|in:active,associate,honorary',
            'residency_visa' => $request->nationality_id != $uaeId ? 'required|file' : 'nullable',
            'passport' => 'required|file',
            'emirates_id' => 'required|file',
            'family_book' => 'nullable|file',
            'academic' => 'nullable|file',
            'fee_proof' => 'required|file',
            'photo' => 'required|image',
            'experience' => 'nullable|file',
            'other_docs' => 'nullable|file',
        ]);

        $data = $request->only([
            'name', 'email', 'message', 'nationality_id', 'membership_type'
        ]);

        $data['status'] = JoinRequest::STATUS_PENDING;

        foreach ([
            'passport', 'emirates_id', 'family_book', 'residency_visa',
            'academic', 'fee_proof', 'photo', 'experience', 'other_docs'
        ] as $field) {
            if ($request->hasFile($field)) {
                $file = $request->file($field);
                $filename = Str::random(10) . '_' . $file->getClientOriginalName();
                $file->move(public_path('join-uploads'), $filename);
                $data[$field] = 'join-uploads/' . $filename;
            } else {
                $data[$field] = null;
            }
        }

        JoinRequest::create($data);

        Notification::route('mail', 'admin@example.com')
            ->notify(new NewJoinRequestNotification((object)$data));

        return redirect()->back()->with('success', 'Your application has been submitted.');
    }

    public function resources()
    {
        return Inertia::render('Resources', [
            'resources' => Resource::latest()->get(),
            'locale' => app()->getLocale(),
            'currentRouteName' => Route::currentRouteName(),
        ]);
    }
}
