<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class TopLibraryUserTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Schema::create('departments', function (Blueprint $table) {
            $table->id();
            $table->string('name');
        });
        Schema::create('user_departments', function (Blueprint $table) {
            $table->foreignId('user_id');
            $table->foreignId('department_id');
        });
        Schema::create('access_controls', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id');
            $table->string('permission');
        });
        Schema::create('top_library_users', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id')->nullable();
            $table->string('name');
            $table->string('photo_path')->nullable();
            $table->integer('books_borrowed');
            $table->date('month');
            $table->boolean('is_active');
            $table->timestamps();
        });
        Schema::create('notifications', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('type');
            $table->morphs('notifiable');
            $table->text('data');
            $table->timestamp('read_at')->nullable();
            $table->timestamps();
            $table->index(['notifiable_type', 'notifiable_id', 'read_at']);
        });
        Schema::create('news_articles', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('status');
            $table->timestamps();
        });
    }

    public function test_admin_library_page_lists_top_users_for_a_user_with_library_access(): void
    {
        DB::table('access_controls')->insert([
            'user_id' => 1,
            'permission' => 'content',
        ]);
        DB::table('top_library_users')->insert([
            'name' => 'Top Reader',
            'books_borrowed' => 8,
            'month' => now()->startOfMonth()->toDateString(),
            'is_active' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        DB::table('notifications')->insert([
            [
                'id' => '00000000-0000-4000-8000-000000000001',
                'type' => 'App\\Notifications\\ContentCreatedNotification',
                'notifiable_type' => User::class,
                'notifiable_id' => 1,
                'data' => json_encode(['title' => 'New article created', 'message' => 'Admin One created "test".', 'type' => 'article']),
                'read_at' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);
        DB::table('news_articles')->insert([
            'title' => 'test',
            'status' => 'pending',
            'created_at' => now()->subMinutes(14),
            'updated_at' => now()->subMinutes(14),
        ]);

        $user = (new User())->forceFill([
            'id' => 1,
            'name' => 'Admin',
            'email' => 'admin@example.com',
        ]);

        $this->actingAs($user)
            ->get('/admin/library/top-library-user')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/library/AddTopLibraryUser')
                ->where('topUsers.0.name', 'Top Reader')
                ->where('currentMonthCount', 1)
                ->where('notifications.0.title', 'New article created')
                ->where('notifications.0.url', '/admin/articles?activity=1')
                ->where('notificationUnreadCount', 1)
            );
    }

    public function test_admin_library_list_includes_records_from_previous_months(): void
    {
        DB::table('access_controls')->insert([
            'user_id' => 1,
            'permission' => 'content',
        ]);
        DB::table('top_library_users')->insert([
            'name' => 'Previous Month Reader',
            'books_borrowed' => 8,
            'month' => now()->subMonth()->startOfMonth()->toDateString(),
            'is_active' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $user = (new User())->forceFill([
            'id' => 1,
            'name' => 'Admin',
            'email' => 'admin@example.com',
        ]);

        $this->actingAs($user)
            ->get('/admin/library/top-library-user')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/library/AddTopLibraryUser')
                ->has('topUsers', 1)
                ->where('topUsers.0.name', 'Previous Month Reader')
                ->where('currentMonthCount', 0)
                ->where('previousMonthCount', 1)
            );
    }

    public function test_admin_library_page_denies_users_without_library_access_control(): void
    {
        $user = (new User())->forceFill([
            'id' => 1,
            'name' => 'Admin',
            'email' => 'admin@example.com',
        ]);

        $this->actingAs($user)
            ->get('/admin/library/top-library-user')
            ->assertForbidden();
    }

    public function test_admin_cannot_add_a_fifth_top_user_for_the_month(): void
    {
        DB::table('access_controls')->insert([
            'user_id' => 1,
            'permission' => 'content',
        ]);
        foreach (range(1, 4) as $rank) {
            DB::table('top_library_users')->insert([
                'name' => "Reader {$rank}",
                'books_borrowed' => 10 - $rank,
                'month' => now()->startOfMonth()->toDateString(),
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        $user = (new User())->forceFill([
            'id' => 1,
            'name' => 'Admin',
            'email' => 'admin@example.com',
        ]);

        $this->actingAs($user)
            ->from('/admin/top-library-user')
            ->post('/admin/top-library-user', [
                'name' => 'Fifth Reader',
                'books_borrowed' => 1,
                'month' => now()->format('Y-m'),
            ])
            ->assertRedirect('/admin/top-library-user')
            ->assertSessionHasErrors('limit');
    }

    public function test_admin_can_add_up_to_four_top_users_for_the_month(): void
    {
        DB::table('access_controls')->insert([
            'user_id' => 1,
            'permission' => 'content',
        ]);
        foreach (range(1, 3) as $rank) {
            DB::table('top_library_users')->insert([
                'name' => "Reader {$rank}",
                'books_borrowed' => 10 - $rank,
                'month' => now()->startOfMonth()->toDateString(),
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        $user = (new User())->forceFill([
            'id' => 1,
            'name' => 'Admin',
            'email' => 'admin@example.com',
        ]);

        $this->actingAs($user)
            ->from('/admin/top-library-user')
            ->post('/admin/top-library-user', [
                'name' => 'Reader 4',
                'books_borrowed' => 6,
                'month' => now()->format('Y-m'),
            ])
            ->assertRedirect('/admin/top-library-user')
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('top_library_users', ['name' => 'Reader 4']);
        $this->assertSame(
            4,
            DB::table('top_library_users')
                ->whereDate('month', now()->startOfMonth()->toDateString())
                ->where('is_active', true)
                ->count()
        );
    }

    public function test_admin_must_archive_previous_users_before_adding_for_the_current_month(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('top-users/previous-reader.jpg', 'photo');

        DB::table('access_controls')->insert([
            'user_id' => 1,
            'permission' => 'content',
        ]);
        DB::table('top_library_users')->insert([
            'name' => 'Previous Month Reader',
            'photo_path' => 'top-users/previous-reader.jpg',
            'books_borrowed' => 8,
            'month' => now()->subMonth()->startOfMonth()->toDateString(),
            'is_active' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $user = (new User())->forceFill([
            'id' => 1,
            'name' => 'Admin',
            'email' => 'admin@example.com',
        ]);

        $this->actingAs($user)
            ->from('/admin/top-library-user')
            ->post('/admin/top-library-user', [
                'name' => 'Current Month Reader',
                'books_borrowed' => 5,
                'month' => now()->format('Y-m'),
            ])
            ->assertRedirect('/admin/top-library-user')
            ->assertSessionHasErrors('previous_users');

        $this->assertDatabaseMissing('top_library_users', ['name' => 'Current Month Reader']);
        $this->assertDatabaseHas('top_library_users', [
            'name' => 'Previous Month Reader',
            'photo_path' => 'top-users/previous-reader.jpg',
            'is_active' => true,
        ]);
        Storage::disk('public')->assertExists('top-users/previous-reader.jpg');

        $previousRecordId = DB::table('top_library_users')
            ->where('name', 'Previous Month Reader')
            ->value('id');
        $this->actingAs($user)
            ->delete("/admin/top-library-user/{$previousRecordId}/archive")
            ->assertRedirect();

        $this->assertDatabaseHas('top_library_users', [
            'name' => 'Previous Month Reader',
            'photo_path' => null,
            'is_active' => false,
        ]);
        Storage::disk('public')->assertMissing('top-users/previous-reader.jpg');

        $this->actingAs($user)
            ->from('/admin/top-library-user')
            ->post('/admin/top-library-user', [
                'name' => 'Current Month Reader',
                'books_borrowed' => 5,
                'month' => now()->format('Y-m'),
            ])
            ->assertRedirect('/admin/top-library-user')
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('top_library_users', [
            'name' => 'Current Month Reader',
            'is_active' => true,
        ]);
    }

    public function test_archiving_a_user_keeps_the_record_and_removes_its_photo(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('top-users/reader.jpg', 'photo');

        DB::table('access_controls')->insert([
            'user_id' => 1,
            'permission' => 'content',
        ]);
        $recordId = DB::table('top_library_users')->insertGetId([
            'name' => 'Archived Reader',
            'photo_path' => 'top-users/reader.jpg',
            'books_borrowed' => 8,
            'month' => now()->startOfMonth()->toDateString(),
            'is_active' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $user = (new User())->forceFill([
            'id' => 1,
            'name' => 'Admin',
            'email' => 'admin@example.com',
        ]);

        $this->actingAs($user)
            ->delete("/admin/top-library-user/{$recordId}/archive")
            ->assertRedirect();

        $this->assertDatabaseHas('top_library_users', [
            'id' => $recordId,
            'name' => 'Archived Reader',
            'photo_path' => null,
            'is_active' => false,
        ]);
        Storage::disk('public')->assertMissing('top-users/reader.jpg');
    }

    public function test_public_api_returns_an_empty_list_when_there_are_no_active_users(): void
    {
        $this->getJson('/api/top-library-user')
            ->assertOk()
            ->assertExactJson(['data' => []]);
    }

    public function test_public_top_library_user_page_hides_archived_records(): void
    {
        foreach (range(0, 5) as $monthsAgo) {
            DB::table('top_library_users')->insert([
                'name' => "Reader {$monthsAgo}",
                'books_borrowed' => 10 + $monthsAgo,
                'month' => now()->subMonths($monthsAgo)->startOfMonth()->toDateString(),
                'is_active' => $monthsAgo !== 5,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        $this->get('/top-library-user')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/library/TopLibraryUser')
                ->has('topUsers', 5)
                ->where('topUsers.0.name', 'Reader 0')
                ->where('topUsers.4.name', 'Reader 4')
            );

        $this->getJson('/api/top-library-user')
            ->assertOk()
            ->assertJsonCount(5, 'data')
            ->assertJsonMissingPath('data.0.note');
    }
}
