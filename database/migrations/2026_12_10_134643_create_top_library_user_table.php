<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('top_library_users', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();

            // Snapshot data (in case user is deleted later)
            $table->string('name');
            $table->string('photo_path')->nullable();
            $table->integer('books_borrowed')->default(0);

            // Month this award belongs to
            $table->date('month'); // store as first day of month (e.g. 2026-12-01)

            $table->boolean('is_active')->default(true);
            $table->timestamps();

            // One top user for the site per month
            $table->unique('month');
            $table->index('is_active');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('top_library_users');
    }
};