<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Foundation\Application;
use Inertia\Inertia;
use Mcamara\LaravelLocalization\Facades\LaravelLocalization;

use App\Http\Controllers\{
    ProfileController,
    HomeController,
    AdminController,
    BoardMemberController,
    FooterLinkController,
    AboutSectionController,
    ChatController,
    ChatbotAuthController,
};
use App\Http\Controllers\Front\PolicyController as FrontPolicy ; 
use App\Http\Controllers\Admin\PolicyController as AdminPolicy ;

// ----------------------
// Auth Routes
// ----------------------
require __DIR__.'/auth.php';

// ----------------------
// Language switch route (optional, if using manual switcher)
// ----------------------

Route::get('/lang/{locale}', function ($locale) {
    if (!in_array($locale, ['en', 'ar'])) abort(400);
    session(['locale' => $locale]);
    return back();
})->name('set.locale');


// ----------------------
// Localization Group
// ----------------------
Route::group([
    'prefix' => LaravelLocalization::setLocale(),
    'middleware' => ['localeSessionRedirect', 'localizationRedirect', 'localeViewPath'],
], function () {

    // ----------------------
    // Public Routes
    // ----------------------
    
    Route::name('front.')->group(function () {
        Route::get('/', [HomeController::class, 'index'])->name('home');
        Route::get('/about', [HomeController::class, 'about'])->name('about');
        Route::get('/programs', [HomeController::class, 'programs'])->name('programs');
        Route::get('/board-members', [BoardMemberController::class, 'index'])->name('board.members');
        Route::get('/events', [HomeController::class, 'events'])->name('events');
        Route::get('/resources', [HomeController::class, 'resources'])->name('resources');
        Route::get('/join-us', [HomeController::class, 'joinForm'])->name('join.form');
        Route::post('/join-us', [HomeController::class, 'join'])->name('join.submit');


        Route::get('/policies',                    [FrontPolicy::class, 'index']);
        Route::get('/policies/{slug}',             [FrontPolicy::class, 'show']);
    });
});
    // ----------------------
    // Dashboard (authenticated)
    // ----------------------
    Route::middleware(['auth', 'verified'])->get('/dashboard', function () {
        return Inertia::render('Dashboard');
    })->name('dashboard');

    // ----------------------
    // Profile Management
    // ----------------------
    Route::middleware('auth')->group(function () {
        Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
        Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
        Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
    });

    // ----------------------
    // Admin Routes
    // ----------------------
    Route::middleware(['auth', 'verified'])->prefix('admin')->name('admin.')->group(function () {
        Route::get('/', [AdminController::class, 'dashboard'])->name('dashboard');

        // Board Members CRUD
        Route::get('/members', [AdminController::class, 'boardMembers'])->name('members');
        Route::post('/members', [AdminController::class, 'storeBoardMember'])->name('members.store');
        Route::post('/members/{id}', [AdminController::class, 'updateBoardMember'])->name('members.update');
        Route::delete('/members/{id}', [AdminController::class, 'deleteBoardMember'])->name('members.delete');

        // Events CRUD
        Route::get('/events', [AdminController::class, 'events'])->name('events');
        Route::post('/events', [AdminController::class, 'createEvent'])->name('events.create');
        Route::post('/events/{id}', [AdminController::class, 'updateEvent'])->name('events.update');
        Route::delete('/events/{id}', [AdminController::class, 'deleteEvent'])->name('events.delete');


        // Resources CRUD
        Route::get('/resources', [AdminController::class, 'resources']);
        Route::post('/resources', [AdminController::class, 'createResource']);
        Route::post('/resources/{id}', [AdminController::class, 'updateResource']);
        Route::delete('/resources/{id}', [AdminController::class, 'deleteResource']);

        // FAQs CRUD
    Route::get   ('faqs',           [AdminController::class, 'faqs'])       ->name('faqs.index');
    Route::post  ('faqs',           [AdminController::class, 'storeFaq'])   ->name('faqs.store');
    Route::put   ('faqs/{faq}',     [AdminController::class, 'updateFaq'])  ->name('faqs.update');
    Route::delete('faqs/{faq}',     [AdminController::class, 'deleteFaq'])  ->name('faqs.delete');

        // Programs CRUD
        Route::get('/programs', [AdminController::class, 'programs']);
        Route::post('/programs', [AdminController::class, 'createProgram']);
        Route::post('/programs/{id}', [AdminController::class, 'updateProgram']);
        Route::delete('/programs/{id}', [AdminController::class, 'deleteProgram']);

        // Join Requests CRUD
        Route::get('/join-requests', [AdminController::class, 'joinRequests'])->name('join.requests');
        Route::patch('/join-requests/{id}/approve', [AdminController::class, 'approveJoinRequest'])->name('join.approve');
        Route::patch('/join-requests/{id}/reject', [AdminController::class, 'rejectJoinRequest'])->name('join.reject');
        Route::delete('/join-requests/{id}', [AdminController::class, 'deleteJoinRequest'])->name('join.delete');

        // Footer Links CRUD
    Route::get   ('/footer-links',          [FooterLinkController::class,'index'])->name('footer.index');
    Route::post  ('/footer-links',          [FooterLinkController::class,'store'])->name('footer.store');
    Route::put   ('/footer-links/{footerLink}', [FooterLinkController::class,'update'])->name('footer.update');
    Route::delete('/footer-links/{footerLink}', [FooterLinkController::class,'destroy'])->name('footer.delete');

    // Show all sections
    Route::get('/about', [AboutSectionController::class, 'index'])->name('about.index');
    Route::post('/about', [AboutSectionController::class, 'store'])->name('about.store');
    Route::put('/about/{aboutSection}', [AboutSectionController::class, 'update'])->name('about.update');
    Route::delete('/about/{aboutSection}', [AboutSectionController::class, 'destroy'])->name('about.destroy');


    Route::get('/policies',            [AdminPolicy::class, 'index']);
    Route::post('/policies',           [AdminPolicy::class, 'store']);
    Route::put('/policies/{policy}',   [AdminPolicy::class, 'update']);
    Route::delete('/policies/{policy}',[AdminPolicy::class, 'destroy']);


    });



/* auth endpoints (already working) */
Route::post('/chatbot/register', [ChatbotAuthController::class, 'register']);
Route::post('/chatbot/login',    [ChatbotAuthController::class, 'login']);
Route::post('/chatbot/logout',   [ChatbotAuthController::class, 'logout']);

/* NEW: talking + history */
Route::post('/chatbot',         [ChatController::class, 'chat']);
Route::get ('/chatbot/history', [ChatController::class, 'history']);

