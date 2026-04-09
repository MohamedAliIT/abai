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
        Schema::create('join_requests', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email');
            $table->text('message')->nullable();
            $table->enum('membership_type', ['active', 'associate', 'honorary']);
            $table->string('passport');
            $table->string('emirates_id');
            $table->string('family_book')->nullable();
            $table->string('residency_visa')->nullable();
            $table->string('academic')->nullable();
            $table->string('fee_proof');
            $table->string('photo');
            $table->string('experience')->nullable();
            $table->string('other_docs')->nullable();
            $table->enum('status', ['pending', 'approved', 'rejected'])->default('pending');
            $table->foreignId('nationality_id')->constrained()->onDelete('cascade');
            $table->text('admin_comment')->nullable();
            $table->timestamps();
        });
        
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('join_requests');
    }
};
