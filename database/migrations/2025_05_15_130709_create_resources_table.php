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
 Schema::create('resources', function (Blueprint $table) {
            $table->id();
            $table->json('title');                   // {en,ar}
            $table->json('description')->nullable(); // وصف مختصر متعدد اللغات
            $table->string('link');                  // URL
            $table->string('source')->nullable();    // الناشر/الجهة
            $table->string('category', 80)->nullable(); // تصنيف حر (e.g. "Guide", "Paper")
            $table->json('tags')->nullable();        // ["ai","events",..]
            $table->boolean('is_featured')->default(false);
            $table->boolean('is_active')->default(true);
            $table->smallInteger('sort_order')->default(0);
            $table->unsignedBigInteger('clicks_count')->default(0);
            $table->dateTime('published_at')->nullable();
            $table->string('thumbnail')->nullable(); // صورة مصغّرة

            $table->timestamps();
            $table->softDeletes();

            $table->index(['is_active','is_featured']);
            $table->index(['category']);
            $table->index(['published_at']);
            $table->index(['sort_order']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('resources');
    }
};
