<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('events', function (Blueprint $table) {
      $table->id();
            $table->json('title');              // {en, ar}
            $table->json('agenda')->nullable(); // {en, ar}
            $table->string('image')->nullable();

            $table->dateTime('date_time');      // وقت البداية (UTC مفضّل)
            $table->string('mode', 10);         // online | onsite | mixed
            $table->string('platform', 16)->nullable(); // zoom | teams | meet | webex | custom
            $table->string('join_url')->nullable();     // رابط الانضمام المباشر
            $table->string('url')->nullable();          // صفحة الفعالية (خارجية/داخلية)
            $table->string('city')->nullable();         // مدينة (للحضوري)
            $table->string('venue')->nullable();        // اسم القاعة/العنوان
            $table->string('source')->nullable();       // eventbrite | manual | ...

            $table->timestamps();

            $table->index(['date_time']);
            $table->index(['mode']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('events');
    }
};
