<?php

namespace App\Http\Middleware;

use App\Models\Event;
use App\Models\NewsArticle;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'auth' => [
                'user' => $request->user()?->loadMissing('departments'),
            ],
            'notifications' => fn () => $request->user()
                ? $request->user()->notifications()->latest()->limit(20)->get()->map(fn ($notification) => [
                    'id' => $notification->id,
                    'title' => $notification->data['title'] ?? 'Notification',
                    'message' => $notification->data['message'] ?? '',
                    'type' => $notification->data['type'] ?? null,
                    'url' => $notification->data['url'] ?? $this->resolveLegacyNotificationUrl($notification),
                    'created_at' => $notification->created_at?->diffForHumans(),
                    'read_at' => $notification->read_at?->toIso8601String(),
                ])->values()
                : [],
            'notificationUnreadCount' => fn () => $request->user()
                ? $request->user()->unreadNotifications()->count()
                : 0,
        ];
    }

    private function resolveLegacyNotificationUrl($notification): ?string
    {
        $type = $notification->data['type'] ?? null;
        $message = $notification->data['message'] ?? '';

        if (!in_array($type, ['article', 'event'], true)) {
            return null;
        }

        if (!preg_match('/ created "(.*)"\.$/u', $message, $matches)) {
            return $type === 'article' ? '/admin/articles' : '/events';
        }

        $contentQuery = $type === 'article'
            ? NewsArticle::query()
            : Event::query();
        $contentQuery->where('title', $matches[1]);

        if ($notification->created_at) {
            $contentQuery->where('created_at', '<=', $notification->created_at->copy()->addMinutes(5));
        }

        $content = $contentQuery->orderByDesc('created_at')->first(['id', 'status']);

        if (!$content) {
            return $type === 'article' ? '/admin/articles' : '/events';
        }

        if ($type === 'event') {
            return '/events/' . $content->id;
        }

        return strtolower((string) $content->status) === 'approved'
            ? '/news/' . $content->id
            : '/admin/articles?activity=' . $content->id;
    }
}
