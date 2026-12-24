import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Building2,
    CheckCircle2,
    Circle,
    Clock,
    FileText,
    Hourglass,
    Plus,
    Send,
    TrendingUp,
    Trophy,
    UserPlus,
} from 'lucide-react';
import { motion } from 'motion/react';
import { AnimatedNumber } from '@/components/animated-number';
import { MonthlyChart } from '@/components/dashboard/monthly-chart';
import type { MonthData } from '@/components/dashboard/monthly-chart';
import { QuoteStatusBadge } from '@/components/quote-status-badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';
import { edit as editBusiness } from '@/routes/business';
import clientRoutes from '@/routes/clients';
import quoteRoutes from '@/routes/quotes';

type QuoteSummary = {
    id: number;
    number: number;
    client: string;
    total: number;
    status: string;
    status_label: string;
    created: string;
};

type Props = {
    onboarding: Record<'business' | 'client' | 'quote' | 'sent', boolean>;
    stats: {
        quoted_month: number;
        quotes_month: number;
        accepted_month: number;
        acceptance_rate: number | null;
        waiting_count: number;
        waiting_total: number;
    };
    months: MonthData[];
    waiting: QuoteSummary[];
    drafts: QuoteSummary[];
    recent: QuoteSummary[];
};

const money = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
});

const onboardingSteps = [
    {
        key: 'business',
        title: 'Configura tu negocio',
        text: 'Logo, NIT y contacto para tus cotizaciones.',
        href: editBusiness(),
        icon: Building2,
    },
    {
        key: 'client',
        title: 'Agrega tu primer cliente',
        text: 'Con su celular para enviarle por WhatsApp.',
        href: clientRoutes.index(),
        icon: UserPlus,
    },
    {
        key: 'quote',
        title: 'Crea tu primera cotización',
        text: 'Agrega ítems y el total se calcula solo.',
        href: quoteRoutes.create(),
        icon: FileText,
    },
    {
        key: 'sent',
        title: 'Envíala por WhatsApp',
        text: 'Y entérate cuando tu cliente la vea.',
        href: quoteRoutes.index(),
        icon: Send,
    },
] as const;

export default function Dashboard({
    onboarding,
    stats,
    months,
    waiting,
    drafts,
    recent,
}: Props) {
    const { auth } = usePage().props;
    const firstName = auth.user?.name.split(' ')[0];
    const done = onboardingSteps.filter((s) => onboarding[s.key]).length;
    const hasData = recent.length > 0;

    const tiles = [
        {
            label: 'Cotizado este mes',
            value: stats.quoted_month,
            format: (n: number) => money.format(n),
            hint: `${stats.quotes_month} ${stats.quotes_month === 1 ? 'cotización' : 'cotizaciones'}`,
            icon: TrendingUp,
            tone: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-300',
        },
        {
            label: 'Aceptado este mes',
            value: stats.accepted_month,
            format: (n: number) => money.format(n),
            hint: 'Ventas que ya cerraste',
            icon: Trophy,
            tone: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300',
        },
        {
            label: 'Tasa de aceptación',
            value: stats.acceptance_rate,
            format: (n: number) => `${Math.round(n)}%`,
            hint: 'De las cotizaciones ya cerradas',
            icon: CheckCircle2,
            tone: 'bg-violet-100 text-violet-600 dark:bg-violet-900/40 dark:text-violet-300',
        },
        {
            label: 'Esperando respuesta',
            value: stats.waiting_count,
            format: (n: number) => String(Math.round(n)),
            hint: `${money.format(stats.waiting_total)} por cerrar`,
            icon: Hourglass,
            tone: 'bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-300',
        },
    ];

    return (
        <>
            <Head title="Inicio" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                            Hola, {firstName}
                        </h1>
                        <p className="text-muted-foreground">
                            {hasData
                                ? 'Así van tus cotizaciones.'
                                : 'Te ayudamos a enviar tu primera cotización.'}
                        </p>
                    </div>
                    <Button
                        className="bg-brand text-white shadow-md shadow-violet-500/25 hover:opacity-90"
                        asChild
                    >
                        <Link href={quoteRoutes.create()}>
                            <Plus />
                            Nueva cotización
                        </Link>
                    </Button>
                </div>

                {done < onboardingSteps.length && (
                    <section className="rounded-2xl border bg-card p-6 shadow-sm">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="text-lg font-semibold">
                                    Primeros pasos
                                </h2>
                                <p className="text-sm text-muted-foreground">
                                    {done} de {onboardingSteps.length}{' '}
                                    completados
                                </p>
                            </div>
                            <div className="h-2 w-full max-w-xs overflow-hidden rounded-full bg-muted">
                                <div
                                    className="bg-brand h-full rounded-full transition-all"
                                    style={{
                                        width: `${(done / onboardingSteps.length) * 100}%`,
                                    }}
                                />
                            </div>
                        </div>
                        <ol className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            {onboardingSteps.map((step) => {
                                const completed = onboarding[step.key];

                                return (
                                    <li key={step.key}>
                                        <Link
                                            href={step.href}
                                            className={cn(
                                                'flex h-full gap-3 rounded-xl border p-4 transition',
                                                completed
                                                    ? 'bg-muted/50'
                                                    : 'hover:border-primary/40 hover:bg-secondary/50',
                                            )}
                                        >
                                            {completed ? (
                                                <CheckCircle2 className="size-5 shrink-0 text-emerald-500" />
                                            ) : (
                                                <Circle className="size-5 shrink-0 text-muted-foreground" />
                                            )}
                                            <span>
                                                <span
                                                    className={cn(
                                                        'block text-sm font-semibold',
                                                        completed &&
                                                            'text-muted-foreground line-through',
                                                    )}
                                                >
                                                    {step.title}
                                                </span>
                                                <span className="text-xs text-muted-foreground">
                                                    {step.text}
                                                </span>
                                            </span>
                                        </Link>
                                    </li>
                                );
                            })}
                        </ol>
                    </section>
                )}

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {tiles.map(
                        (
                            { label, value, format, hint, icon: Icon, tone },
                            i,
                        ) => (
                            <motion.div
                                key={label}
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.07, duration: 0.35 }}
                                whileHover={{ y: -3 }}
                                className="rounded-2xl border bg-card p-5 shadow-sm transition-shadow hover:shadow-md"
                            >
                                <div className="flex items-center justify-between">
                                    <p className="text-sm font-medium text-muted-foreground">
                                        {label}
                                    </p>
                                    <span
                                        className={cn(
                                            'flex size-9 items-center justify-center rounded-xl',
                                            tone,
                                        )}
                                    >
                                        <Icon className="size-5" />
                                    </span>
                                </div>
                                <p className="mt-3 text-2xl font-bold tracking-tight">
                                    {value === null ? (
                                        '—'
                                    ) : (
                                        <AnimatedNumber
                                            value={value}
                                            format={format}
                                        />
                                    )}
                                </p>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {hint}
                                </p>
                            </motion.div>
                        ),
                    )}
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    <section className="rounded-2xl border bg-card p-6 shadow-sm lg:col-span-2">
                        <h2 className="text-lg font-semibold">
                            Últimos 6 meses
                        </h2>
                        <p className="mb-4 text-sm text-muted-foreground">
                            Cotizado y aceptado según el mes de creación
                        </p>
                        <MonthlyChart months={months} />
                    </section>

                    <section className="rounded-2xl border bg-card p-6 shadow-sm">
                        <h2 className="flex items-center gap-2 text-lg font-semibold">
                            <Clock className="size-5 text-amber-500" />
                            Esperando respuesta
                        </h2>
                        <p className="mb-4 text-sm text-muted-foreground">
                            Las más antiguas primero
                        </p>
                        <QuoteList
                            quotes={waiting}
                            empty="Nada pendiente. Cuando envíes una cotización, aparecerá aquí."
                        />
                    </section>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    <section className="rounded-2xl border bg-card p-6 shadow-sm lg:col-span-2">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-lg font-semibold">
                                Cotizaciones recientes
                            </h2>
                            {hasData && (
                                <Link
                                    href={quoteRoutes.index()}
                                    className="flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                                >
                                    Ver todas
                                    <ArrowRight className="size-4" />
                                </Link>
                            )}
                        </div>
                        <QuoteList
                            quotes={recent}
                            empty="Aún no tienes cotizaciones. ¡Crea la primera en menos de un minuto!"
                        />
                    </section>

                    <section className="rounded-2xl border bg-card p-6 shadow-sm">
                        <h2 className="flex items-center gap-2 text-lg font-semibold">
                            <Send className="size-5 text-primary" />
                            Por enviar
                        </h2>
                        <p className="mb-4 text-sm text-muted-foreground">
                            Borradores listos para tu cliente
                        </p>
                        <QuoteList
                            quotes={drafts}
                            empty="No tienes borradores pendientes."
                        />
                    </section>
                </div>
            </div>
        </>
    );
}

function QuoteList({
    quotes,
    empty,
}: {
    quotes: QuoteSummary[];
    empty: string;
}) {
    if (quotes.length === 0) {
        return (
            <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
                {empty}
            </p>
        );
    }

    return (
        <ul className="divide-y">
            {quotes.map((quote) => (
                <li key={quote.id}>
                    <Link
                        href={quoteRoutes.show(quote.id)}
                        className="-mx-2 flex items-center justify-between gap-3 rounded-lg px-2 py-3 transition hover:bg-muted/50"
                    >
                        <div className="min-w-0">
                            <p className="truncate font-medium">
                                No. {quote.number} · {quote.client}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                {quote.created}
                            </p>
                        </div>
                        <div className="flex shrink-0 flex-col items-end gap-1">
                            <span className="text-sm font-semibold">
                                {money.format(quote.total)}
                            </span>
                            <QuoteStatusBadge
                                status={quote.status}
                                label={quote.status_label}
                            />
                        </div>
                    </Link>
                </li>
            ))}
        </ul>
    );
}

Dashboard.layout = {
    breadcrumbs: [{ title: 'Inicio', href: dashboard() }],
};
