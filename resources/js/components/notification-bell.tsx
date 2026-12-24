import { Link, router, usePage, usePoll } from '@inertiajs/react';
import {
    AlarmClock,
    Bell,
    CheckCircle2,
    Eye,
    MessageCircleWarning,
    XCircle,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { celebrate } from '@/lib/confetti';
import { cn } from '@/lib/utils';
import notificationRoutes from '@/routes/notifications';
import type { AppNotification } from '@/types/notifications';

const icons: Record<string, { icon: LucideIcon; tone: string }> = {
    viewed: {
        icon: Eye,
        tone: 'bg-violet-100 text-violet-600 dark:bg-violet-900/40 dark:text-violet-300',
    },
    accepted: {
        icon: CheckCircle2,
        tone: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300',
    },
    rejected: {
        icon: XCircle,
        tone: 'bg-rose-100 text-rose-600 dark:bg-rose-900/40 dark:text-rose-300',
    },
    expiring: {
        icon: AlarmClock,
        tone: 'bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-300',
    },
    stale: {
        icon: MessageCircleWarning,
        tone: 'bg-sky-100 text-sky-600 dark:bg-sky-900/40 dark:text-sky-300',
    },
};

export function NotificationBell() {
    const { notifications } = usePage().props;

    // Consulta solo las notificaciones cada 30 s, sin recargar la página
    usePoll(30000, { only: ['notifications'] });

    // Aviso emergente cuando llega una nueva
    const previousUnread = useRef(notifications?.unread ?? 0);
    useEffect(() => {
        const unread = notifications?.unread ?? 0;
        const latest = notifications?.items.find((n) => !n.read);

        if (unread > previousUnread.current && latest) {
            if (latest.kind === 'accepted') {
                toast.success(latest.message);
                celebrate();
            } else {
                toast.info(latest.message);
            }
        }

        previousUnread.current = unread;
    }, [notifications]);

    if (!notifications) {
        return null;
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    className="relative"
                    aria-label={`Notificaciones (${notifications.unread} sin leer)`}
                >
                    <Bell
                        className={cn(
                            notifications.unread > 0 &&
                                'animate-[wiggle_1s_ease-in-out]',
                        )}
                    />
                    {notifications.unread > 0 && (
                        <span className="bg-brand absolute -top-0.5 -right-0.5 flex min-w-5 items-center justify-center rounded-full px-1 text-[10px] font-bold text-white ring-2 ring-background">
                            {notifications.unread > 9
                                ? '9+'
                                : notifications.unread}
                        </span>
                    )}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 p-0">
                <div className="flex items-center justify-between border-b px-4 py-3">
                    <p className="font-semibold">Notificaciones</p>
                    {notifications.unread > 0 && (
                        <button
                            type="button"
                            className="text-xs font-medium text-primary hover:underline"
                            onClick={() =>
                                router.post(
                                    notificationRoutes.readAll.url(),
                                    {},
                                    {
                                        preserveScroll: true,
                                        only: ['notifications'],
                                    },
                                )
                            }
                        >
                            Marcar todas como leídas
                        </button>
                    )}
                </div>
                {notifications.items.length === 0 ? (
                    <div className="flex flex-col items-center gap-2 px-4 py-10 text-center text-sm text-muted-foreground">
                        <Bell className="size-8 opacity-40" />
                        Aquí verás cuando tus clientes abran o respondan tus
                        cotizaciones.
                    </div>
                ) : (
                    <ul className="max-h-96 divide-y overflow-y-auto">
                        {notifications.items.map((item) => (
                            <NotificationItem key={item.id} item={item} />
                        ))}
                    </ul>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

function NotificationItem({ item }: { item: AppNotification }) {
    const { icon: Icon, tone } = icons[item.kind ?? 'viewed'] ?? icons.viewed;

    return (
        <li>
            <Link
                href={notificationRoutes.open.url(item.id)}
                className={cn(
                    'flex gap-3 px-4 py-3 text-sm transition hover:bg-muted/60',
                    !item.read && 'bg-secondary/40',
                )}
            >
                <span
                    className={cn(
                        'flex size-8 shrink-0 items-center justify-center rounded-full',
                        tone,
                    )}
                >
                    <Icon className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                    <span
                        className={cn('block', !item.read && 'font-semibold')}
                    >
                        {item.message}
                    </span>
                    <span className="text-xs text-muted-foreground">
                        {item.ago}
                    </span>
                </span>
                {!item.read && (
                    <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" />
                )}
            </Link>
        </li>
    );
}
