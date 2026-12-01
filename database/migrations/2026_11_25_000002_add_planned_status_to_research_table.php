<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        DB::statement("ALTER TABLE research MODIFY COLUMN status ENUM('ongoing','completed','planned') NOT NULL DEFAULT 'ongoing'");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement("ALTER TABLE research MODIFY COLUMN status ENUM('ongoing','completed') NOT NULL DEFAULT 'ongoing'");
    }
};