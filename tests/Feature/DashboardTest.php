<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Schema::create('departments', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug');
        });
        Schema::create('user_departments', function (Blueprint $table) {
            $table->unsignedBigInteger('user_id');
            $table->unsignedBigInteger('department_id');
        });
        Schema::create('news_articles', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('department')->nullable();
            $table->string('status');
            $table->unsignedBigInteger('created_by')->nullable();
            $table->timestamps();
        });
        Schema::create('events', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('department')->nullable();
            $table->string('status');
            $table->date('date');
            $table->unsignedBigInteger('created_by')->nullable();
            $table->timestamps();
        });
    }

    public function test_dashboard_returns_global_department_and_event_statistics(): void
    {
        $libraryId = DB::table('departments')->insertGetId([
            'name' => 'Library',
            'slug' => 'library',
        ]);
        DB::table('departments')->insert([
            'name' => 'Business',
            'slug' => 'business',
        ]);
        DB::table('user_departments')->insert([
            'user_id' => 1,
            'department_id' => $libraryId,
        ]);

        DB::table('news_articles')->insert([
            ['title' => 'Published library article', 'department' => 'library', 'status' => 'approved', 'created_at' => now(), 'updated_at' => now()],
            ['title' => 'Pending library article', 'department' => 'Library', 'status' => 'pending', 'created_at' => now(), 'updated_at' => now()],
            ['title' => 'Business article one', 'department' => 'business', 'status' => 'approved', 'created_at' => now(), 'updated_at' => now()],
            ['title' => 'Business article two', 'department' => 'business', 'status' => 'approved', 'created_at' => now(), 'updated_at' => now()],
            ['title' => 'Pending business article', 'department' => 'business', 'status' => 'pending', 'created_at' => now(), 'updated_at' => now()],
            ['title' => 'Rejected library article', 'department' => 'library', 'status' => 'rejected', 'created_at' => now(), 'updated_at' => now()],
            ['title' => 'Rejected business article', 'department' => 'business', 'status' => 'rejected', 'created_at' => now(), 'updated_at' => now()],
        ]);
        DB::table('events')->insert([
            ['title' => 'Active event', 'department' => 'Library', 'status' => 'active', 'date' => now()->toDateString(), 'created_at' => now(), 'updated_at' => now()],
            ['title' => 'Upcoming event', 'department' => 'library', 'status' => 'upcoming', 'date' => now()->addWeek()->toDateString(), 'created_at' => now(), 'updated_at' => now()],
            ['title' => 'Past event', 'department' => 'library', 'status' => 'completed', 'date' => now()->subWeek()->toDateString(), 'created_at' => now(), 'updated_at' => now()],
        ]);

        $user = (new User())->forceFill([
            'id' => 1,
            'name' => 'Library Admin',
            'firstname' => 'Library',
            'email' => 'library@example.com',
        ]);

        $this->actingAs($user)
            ->getJson('/api/dashboard/stats')
            ->assertOk()
            ->assertJsonPath('stats.totalArticles', 7)
            ->assertJsonPath('stats.pendingArticles', 2)
            ->assertJsonPath('stats.rejectedArticles', 2)
            ->assertJsonPath('stats.departmentArticles', 3)
            ->assertJsonPath('stats.departmentPendingArticles', 1)
            ->assertJsonPath('stats.departmentRejectedArticles', 1)
            ->assertJsonPath('stats.totalEvents', 3)
            ->assertJsonPath('stats.activeEvents', 1)
            ->assertJsonPath('stats.upcomingEvents', 1)
            ->assertJsonPath('stats.pastEvents', 1)
            ->assertJsonPath('departmentRanking.0.name', 'Business')
            ->assertJsonPath('departmentRanking.0.totalPostings', 4)
            ->assertJsonFragment(['type' => 'Article'])
            ->assertJsonFragment(['type' => 'Event', 'url' => '/events/1'])
            ->assertJsonFragment(['type' => 'Article', 'url' => '/admin/articles?activity=2']);
    }

    public function test_dashboard_returns_all_recent_department_activity_without_a_limit(): void
    {
        $departmentId = DB::table('departments')->insertGetId([
            'name' => 'Library',
            'slug' => 'library',
        ]);
        DB::table('user_departments')->insert([
            'user_id' => 1,
            'department_id' => $departmentId,
        ]);

        foreach (range(1, 10) as $number) {
            DB::table('news_articles')->insert([
                'title' => 'Library article ' . $number,
                'department' => 'library',
                'status' => 'approved',
                'created_at' => now()->subMinutes($number),
                'updated_at' => now()->subMinutes($number),
            ]);
        }

        $user = (new User())->forceFill([
            'id' => 1,
            'name' => 'Library Admin',
            'firstname' => 'Library',
            'email' => 'library@example.com',
        ]);

        $this->actingAs($user)
            ->getJson('/api/dashboard/stats')
            ->assertOk()
            ->assertJsonCount(10, 'recentActivity');
    }
}
