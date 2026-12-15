<?php

namespace App\Notifications;

use Illuminate\Notifications\Notification;

class ContentCreatedNotification extends Notification
{
    public function __construct(
        private string $contentType,
        private string $contentTitle,
        private ?string $creatorName,
        private string $url
    ) {
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        $creator = $this->creatorName ?: 'A user';

        return [
            'title' => "New {$this->contentType} created",
            'message' => "{$creator} created \"{$this->contentTitle}\".",
            'type' => $this->contentType,
            'url' => $this->url,
        ];
    }
}
