<?php

namespace App\Notifications;

use Illuminate\Notifications\Notification;

class ArticlePublishedNotification extends Notification
{
    public function __construct(
        private string $articleTitle,
        private string $departmentName,
        private string $articleUrl
    ) {
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'New article posted',
            'message' => "A new article, \"{$this->articleTitle}\", was posted by the {$this->departmentName} department.",
            'type' => 'article',
            'url' => $this->articleUrl,
        ];
    }
}
