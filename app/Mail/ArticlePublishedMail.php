<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class ArticlePublishedMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public string $articleTitle,
        public string $departmentName,
        public string $articleUrl
    ) {
    }

    public function build(): self
    {
        return $this
            ->subject('New article posted by ' . $this->departmentName)
            ->view('emails.article-published');
    }
}
