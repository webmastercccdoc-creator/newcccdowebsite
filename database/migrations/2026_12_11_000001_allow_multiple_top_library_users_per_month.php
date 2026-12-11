<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('top_library_users', function (Blueprint $table) {
            $table->dropUnique('top_library_users_month_unique');
            $table->index(['month', 'is_active']);
        });
    }

    public function down(): void
    {
        Schema::table('top_library_users', function (Blueprint $table) {
            $table->dropIndex('top_library_users_month_is_active_index');
            $table->unique('month');
        });
    }
};
