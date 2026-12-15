<?php

namespace App\Services;

use App\Mail\ArticlePublishedMail;
use App\Models\User;
use App\Notifications\ContentCreatedNotification;
use Illuminate\Notifications\Notification as LaravelNotification;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;

class ContentNotificationService
{
    public function notifyAllUsers(string $contentType, string $title, ?string $creatorName, string $url): void
    {
        $this->notifyAllUsersWith(
            new ContentCreatedNotification($contentType, $title, $creatorName, $url)
        );
    }

    public function notifyAllUsersWith(LaravelNotification $notification): void
    {
        User::query()
            ->select('id')
            ->chunkById(500, function ($users) use ($notification) {
                Notification::send($users, $notification);
            });
    }

    public function emailArticlePublicationToSubscribedUsers(
        string $articleTitle,
        string $departmentName,
        string $articleUrl
    ): void {
        User::query()
            ->where('email_notifications', true)
            ->whereNotNull('email')
            ->where('email', '!=', '')
            ->select(['id', 'email'])
            ->chunkById(500, function ($users) use ($articleTitle, $departmentName, $articleUrl) {
                foreach ($users as $user) {
                    Mail::to($user->email)->send(new ArticlePublishedMail(
                        $articleTitle,
                        $departmentName,
                        $articleUrl
                    ));
                }
            });
    }
}
