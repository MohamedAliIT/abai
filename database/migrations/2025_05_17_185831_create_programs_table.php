<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('programs', function (Blueprint $table) {
            $table->id();
            $table->json('title');                // {en,ar}
            $table->json('description')->nullable();

            // محتوى/تعريف
            $table->string('slug')->unique();     // URL-safe
            $table->enum('status', ['draft','published','archived'])->default('draft');

            // مواعيد ومكان/وضع الحضور
            $table->dateTime('starts_at')->nullable();
            $table->dateTime('ends_at')->nullable();
            $table->enum('mode', ['online','onsite','mixed'])->nullable();
            $table->enum('platform', ['zoom','teams','meet','webex','custom'])->nullable();
            $table->string('join_url')->nullable();   // لينك الانضمام لو Online/Mixed
            $table->string('venue')->nullable();      // قاعة/مبنى
            $table->string('city', 120)->nullable();

            // روابط/ملفات وصور
            $table->string('apply_url')->nullable();  // رابط تقديم
            $table->string('thumbnail')->nullable();  // صورة
            $table->string('brochure')->nullable();   // PDF أو ملف معلومات

            // تمييز ونشر
            $table->boolean('is_featured')->default(false);
            $table->boolean('is_active')->default(true);
            $table->smallInteger('sort_order')->default(0);

            // تواصل
            $table->string('contact_email')->nullable();
            $table->string('contact_phone', 40)->nullable();

            $table->timestamps();
            $table->softDeletes();

            // فهارس
            $table->index(['status','is_active']);
            $table->index(['starts_at','ends_at']);
            $table->index(['mode','city']);
            $table->index(['sort_order']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('programs');
    }
};
