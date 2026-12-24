<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Illuminate\Notifications\DatabaseNotification;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $request->user(),
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            // Se evalúa solo si hay sesión; la campana la recarga cada 30 segundos
            'notifications' => fn () => $request->user() ? $this->notifications($request) : null,
        ];
    }

    /** @return array{unread: int, items: array<int, array<string, mixed>>} */
    private function notifications(Request $request): array
    {
        $user = $request->user();

        return [
            'unread' => $user->unreadNotifications()->count(),
            'items' => $user->notifications()->latest()->take(8)->get()
                ->map(fn (DatabaseNotification $notification) => [
                    'id' => $notification->id,
                    'kind' => $notification->data['kind'] ?? null,
                    'message' => $notification->data['message'] ?? '',
                    'quote_id' => $notification->data['quote_id'] ?? null,
                    'read' => $notification->read_at !== null,
                    'ago' => $notification->created_at?->diffForHumans(),
                ])
                ->values()
                ->all(),
        ];
    }
}
