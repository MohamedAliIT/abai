<?php

namespace App\Http\Controllers;

use App\Models\ChatbotUser;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Session;

class ChatbotAuthController extends Controller
{
    /* --------------------------------------------------------------------------
     |  API-style endpoints – JSON only (used by the React widget)
     |-------------------------------------------------------------------------- */

    /**
     * POST /chatbot/register
     */
    public function register(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name'          => ['required', 'string', 'max:255'],
            'email'         => ['required', 'email', 'unique:chatbot_users,email'],
            'password'      => ['required', 'string', 'min:6', 'confirmed'],
            'accept_policy' => ['accepted'],
        ]);

        $user = ChatbotUser::create([
            'name'          => $data['name'],
            'email'         => $data['email'],
            'password'      => Hash::make($data['password']),
            'accept_policy' => true,
        ]);

        Session::put('chatbot_user', $user->id);

        return response()->json(['message' => 'registered'], 201);
    }

    /**
     * POST /chatbot/login
     */
    public function login(Request $request): JsonResponse
    {
        $creds = $request->validate([
            'email'    => ['required', 'email'],
            'password' => ['required'],
        ]);

        $user = ChatbotUser::where('email', $creds['email'])->first();

        if (! $user || ! Hash::check($creds['password'], $user->password)) {
            return response()->json([
                'errors' => ['email' => ['Invalid credentials']],
            ], 422);
        }

        Session::put('chatbot_user', $user->id);

        return response()->json(['message' => 'logged in']);
    }

    /**
     * POST /chatbot/logout
     */
    public function logout(): JsonResponse
    {
        Session::forget('chatbot_user');

        return response()->json(['message' => 'logged out']);
    }

    /* --------------------------------------------------------------------------
     |  Optional HTML views (still accessible if you link to them elsewhere)
     |-------------------------------------------------------------------------- */

    public function showLoginForm()      { return view('chatbot.login'); }
    public function showRegisterForm()   { return view('chatbot.register'); }
    public function privacyPolicy()      { return view('chatbot.privacy-policy'); }
}
