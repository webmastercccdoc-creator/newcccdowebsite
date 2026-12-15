<?php

namespace App\Notifications;

use Illuminate\Notifications\Notification;

class ArticleApprovedNotification extends Notification
{
    public function __construct(private string $articleTitle, private string $articleUrl)
    {
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Your article was approved',
            'message' => "Your article \"{$this->articleTitle}\" has been approved and is now available.",
            'type' => 'article',
            'url' => $this->articleUrl,
        ];
    }
}
