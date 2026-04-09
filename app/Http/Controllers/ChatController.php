<?php

namespace App\Http\Controllers;

use App\Models\Message;
use App\Services\OpenAIService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Session;

class ChatController extends Controller
{
    /* inject your Guzzle-based wrapper */
    public function __construct(private OpenAIService $ai) {}

    /* ────────────────────────────────────────────────────────────────
       POST /chatbot  →  save user line, fetch GPT reply, save bot line
    ───────────────────────────────────────────────────────────────── */
    public function chat(Request $request): JsonResponse
    {
        /** 1 ▸ must be logged-in */
        if (! Session::has('chatbot_user')) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }
        $uid = Session::get('chatbot_user');

        /** 2 ▸ validate text */
        $msg = trim(
            $request->validate(['message' => 'required|string|max:2000'])['message']
        );

        /** 3 ▸ persist USER line immediately */
        $this->storeUser($uid, $msg);

        /** 4 ▸ Calendly shortcut */
        if ($this->wantsMeeting($msg)) {
            $bot = 'Sure! You can schedule a meeting using this link: '
                 . '<a href="https://calendly.com/lawfirm-liberallawyers/30min" target="_blank">Click&nbsp;Here</a>';
            $this->storeBot($uid, $bot);
            return response()->json(['response' => $bot]);
        }

        /** 5 ▸ 24-hour identical-prompt cache */
        $keyResp = 'cb_resp_' . md5($msg);
        if ($cached = Cache::get($keyResp)) {
            $this->storeBot($uid, $cached);          // still save bot line
            return response()->json(['response' => $cached]);
        }

        /** 6 ▸ build / fetch 7-day history */
        $keyHist = "cb_hist_$uid";
        $hist    = Cache::get($keyHist, []);

        if ($hist === []) {
    $hist[] = [
        'role'   => 'system',
        'content' =>
            // ▸ who you are
            "You are the official virtual assistant for the \"Association for "
          . "Blockchain and Artificial Intelligence (AI) – Dubai\"."

          // ▸ what to do when a user needs real-world follow-up
          . " If the user explicitly asks to speak with someone, requests a "
          . "phone number, meeting, partnership, membership details, or any "
          . "other direct assistance, give them our contact information: "
          . "phone +971-4-321-3313 and email info@abaiuae.com."

          // ▸ normal behaviour
          . " For general questions about blockchain, AI, the association’s "
          . "events, initiatives, or technology trends, answer helpfully in a "
          . "concise, friendly style."

          // ▸ language hint
          . " Detect the user’s language (English or Arabic) and reply in the "
          . "same language unless they ask otherwise."  // final period
          . "If anyone ansk you about information visit this url https://abai.ae/en/about?en= , and give him information",
          
    ];
}

        $hist[] = ['role' => 'user', 'content' => $msg];

        /** 7 ▸ call OpenAI through the service */
        $bot = $this->ai->chat($hist);

        /** 8 ▸ persist BOT line + update caches */
        $this->storeBot($uid, $bot);

        $hist[] = ['role' => 'assistant', 'content' => $bot];
        Cache::put($keyHist, $hist, now()->addDays(7));
        Cache::put($keyResp, $bot,  now()->addHours(24));

        return response()->json(['response' => $bot]);
    }

    /* ────────────────────────────────────────────────────────────────
       GET /chatbot/history  →  auth flag + previous messages
    ───────────────────────────────────────────────────────────────── */
    public function history(): JsonResponse
    {
        if (! Session::has('chatbot_user')) {
            return response()->json(['auth' => false, 'messages' => []]);
        }

        $uid  = Session::get('chatbot_user');
        $msgs = Message::where('chatbot_user_id', $uid)
            ->orderBy('id')
            ->get(['content', 'is_bot']);

        return response()->json([
            'auth'     => true,
            'messages' => $msgs,
        ]);
    }

    /* ─────────────────────────── helpers ─────────────────────────── */

    private function storeUser(int $uid, string $text): void
    {
        Message::create([
            'chatbot_user_id' => $uid,
            'content'         => $text,
            'is_bot'          => false,
        ]);
    }

    private function storeBot(int $uid, string $text): void
    {
        Message::create([
            'chatbot_user_id' => $uid,
            'content'         => $text,
            'is_bot'          => true,
        ]);
    }

    private function wantsMeeting(string $msg): bool
    {
        $m = mb_strtolower($msg);
        return collect(['schedule', 'meeting', 'appointment', 'book', 'calendar'])
            ->contains(fn ($kw) => str_contains($m, $kw));
    }
}
