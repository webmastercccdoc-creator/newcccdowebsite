<?php

namespace Tests\Feature;

use App\Models\User;
use App\Mail\ArticlePublishedMail;
use App\Notifications\ArticleApprovedNotification;
use App\Notifications\ArticlePublishedNotification;
use App\Notifications\ContentCreatedNotification;
use App\Services\ContentNotificationService;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class ContentNotificationServiceTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email');
            $table->boolean('email_notifications')->default(true);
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
        Schema::create('departments', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->nullable();
        });
        Schema::create('user_departments', function (Blueprint $table) {
            $table->unsignedBigInteger('user_id');
            $table->unsignedBigInteger('department_id');
        });
        Schema::create('access_controls', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id');
            $table->string('permission');
        });
        Schema::create('news_articles', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->text('content')->nullable();
            $table->string('department')->nullable();
            $table->date('date')->nullable();
            $table->string('status');
            $table->unsignedBigInteger('created_by')->nullable();
            $table->timestamps();
        });
    }

    public function test_content_creation_notifications_are_sent_to_every_registered_user(): void
    {
        DB::table('users')->insert([
            ['name' => 'Admin One', 'email' => 'one@example.com'],
            ['name' => 'Admin Two', 'email' => 'two@example.com'],
            ['name' => 'Student', 'email' => 'student@example.com'],
        ]);
        Notification::fake();

        app(ContentNotificationService::class)->notifyAllUsers(
            'event',
            'Campus update',
            'Admin One',
            '/events/42'
        );

        $users = User::all();
        $this->assertCount(3, $users);

        foreach ($users as $user) {
            Notification::assertSentTo(
                $user,
                ContentCreatedNotification::class,
                fn ($notification) => $notification->toArray($user) === [
                    'title' => 'New event created',
                    'message' => 'Admin One created "Campus update".',
                    'type' => 'event',
                    'url' => '/events/42',
                ]
            );
        }
    }

    public function test_notification_can_only_be_marked_read_by_its_recipient(): void
    {
        DB::table('users')->insert([
            ['name' => 'Recipient', 'email' => 'recipient@example.com'],
            ['name' => 'Other User', 'email' => 'other@example.com'],
        ]);
        DB::table('notifications')->insert([
            'id' => '00000000-0000-4000-8000-000000000001',
            'type' => ContentCreatedNotification::class,
            'notifiable_type' => User::class,
            'notifiable_id' => 1,
            'data' => json_encode(['title' => 'New article created', 'url' => '/news/42']),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $recipient = (new User())->forceFill([
            'id' => 1,
            'name' => 'Recipient',
            'email' => 'recipient@example.com',
        ]);

        $this->actingAs($recipient)
            ->patchJson('/api/notifications/00000000-0000-4000-8000-000000000001/read')
            ->assertNoContent();

        $this->assertNotNull(DB::table('notifications')->value('read_at'));
    }

    public function test_notification_cannot_be_marked_read_by_another_user(): void
    {
        DB::table('users')->insert([
            ['name' => 'Recipient', 'email' => 'recipient@example.com'],
            ['name' => 'Other User', 'email' => 'other@example.com'],
        ]);
        DB::table('notifications')->insert([
            'id' => '00000000-0000-4000-8000-000000000002',
            'type' => ContentCreatedNotification::class,
            'notifiable_type' => User::class,
            'notifiable_id' => 1,
            'data' => json_encode(['title' => 'New article created', 'url' => '/news/42']),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $otherUser = (new User())->forceFill([
            'id' => 2,
            'name' => 'Other User',
            'email' => 'other@example.com',
        ]);

        $this->actingAs($otherUser)
            ->patchJson('/api/notifications/00000000-0000-4000-8000-000000000002/read')
            ->assertNotFound();

        $this->assertNull(DB::table('notifications')->value('read_at'));
    }

    public function test_approving_an_article_notifies_all_users_and_personally_notifies_its_creator(): void
    {
        DB::table('users')->insert([
            ['name' => 'Author', 'email' => 'author@example.com'],
            ['name' => 'Approver', 'email' => 'approver@example.com'],
        ]);
        DB::table('users')->where('id', 1)->update(['email_notifications' => false]);
        DB::table('access_controls')->insert([
            'user_id' => 2,
            'permission' => 'approve_articles',
        ]);
        DB::table('departments')->insert([
            'name' => 'Library',
            'slug' => 'library',
        ]);
        DB::table('news_articles')->insert([
            'title' => 'Approved campus news',
            'content' => 'Article body',
            'department' => 'library',
            'date' => now()->toDateString(),
            'status' => 'pending',
            'created_by' => 1,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        Notification::fake();
        \Illuminate\Support\Facades\Mail::fake();

        $approver = (new User())->forceFill([
            'id' => 2,
            'name' => 'Approver',
            'email' => 'approver@example.com',
        ]);

        $this->actingAs($approver)
            ->putJson('/admin/articles/1/approve')
            ->assertOk()
            ->assertJsonPath('article.status', 'approved');

        $creator = User::findOrFail(1);
        Notification::assertSentTo(
            $creator,
            ArticleApprovedNotification::class,
            fn ($notification) => $notification->toArray($creator) === [
                'title' => 'Your article was approved',
                'message' => 'Your article "Approved campus news" has been approved and is now available.',
                'type' => 'article',
                'url' => '/news/1',
            ]
        );
        $publishedNotificationMatches = fn ($notification) => $notification->toArray($creator) === [
            'title' => 'New article posted',
            'message' => 'A new article, "Approved campus news", was posted by the Library department.',
            'type' => 'article',
            'url' => '/news/1',
        ];
        Notification::assertSentTo($creator, ArticlePublishedNotification::class, $publishedNotificationMatches);
        Notification::assertSentTo(
            $approver,
            ArticlePublishedNotification::class,
            fn ($notification) => $notification->toArray($approver) === [
                'title' => 'New article posted',
                'message' => 'A new article, "Approved campus news", was posted by the Library department.',
                'type' => 'article',
                'url' => '/news/1',
            ]
        );
        Notification::assertNotSentTo($approver, ArticleApprovedNotification::class);
        Notification::assertNotSentTo($creator, ContentCreatedNotification::class);
        \Illuminate\Support\Facades\Mail::assertSent(
            ArticlePublishedMail::class,
            fn ($mail) => $mail->hasTo('approver@example.com')
                && $mail->articleTitle === 'Approved campus news'
                && $mail->departmentName === 'Library'
                && $mail->articleUrl === url('/news/1')
        );
        \Illuminate\Support\Facades\Mail::assertNotSent(
            ArticlePublishedMail::class,
            fn ($mail) => $mail->hasTo('author@example.com')
        );
    }
}
