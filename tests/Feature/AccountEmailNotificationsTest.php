<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class AccountEmailNotificationsTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email');
            $table->boolean('email_notifications')->default(true);
            $table->string('password')->nullable();
            $table->string('profile_photo_path')->nullable();
            $table->timestamps();
        });
        Schema::create('departments', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->nullable();
        });
        Schema::create('user_departments', function (Blueprint $table) {
            $table->unsignedBigInteger('user_id');
            $table->unsignedBigInteger('department_id');
        });
    }

    public function test_user_can_disable_email_notifications_in_account_settings(): void
    {
        DB::table('users')->insert([
            'id' => 1,
            'name' => 'Account Owner',
            'email' => 'owner@example.com',
            'email_notifications' => true,
        ]);
        $user = User::findOrFail(1);

        $this->actingAs($user)
            ->patchJson('/admin/account-settings', [
                'name' => 'Account Owner',
                'email_notifications' => false,
            ])
            ->assertOk()
            ->assertJsonPath('user.email_notifications', false);

        $this->assertFalse($user->fresh()->email_notifications);
    }

    public function test_omitting_email_notification_preference_preserves_existing_value(): void
    {
        DB::table('users')->insert([
            'id' => 1,
            'name' => 'Account Owner',
            'email' => 'owner@example.com',
            'email_notifications' => false,
        ]);
        $user = User::findOrFail(1);

        $this->actingAs($user)
            ->patchJson('/admin/account-settings', [
                'name' => 'Updated Name',
            ])
            ->assertOk()
            ->assertJsonPath('user.email_notifications', false);

        $this->assertFalse($user->fresh()->email_notifications);
    }
}
