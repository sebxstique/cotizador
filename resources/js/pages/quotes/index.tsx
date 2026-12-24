import { Head, Link, router } from '@inertiajs/react';
import { ChevronRight, Eye, Plus } from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '@/components/empty-state';
import {
    QuotesIllustration,
    NoResultsIllustration,
} from '@/components/illustrations';
import { PageHeader } from '@/components/page-header';
import { PdfPreviewDialog } from '@/components/pdf-preview-dialog';
import { Pagination } from '@/components/pagination';
import type { Paginated } from '@/components/pagination';
import { QuoteStatusBadge } from '@/components/quote-status-badge';
import { SearchInput } from '@/components/search-input';
import { WhatsAppIcon } from '@/components/whatsapp-icon';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import quoteRoutes from '@/routes/quotes';

type QuoteSummary = {
    id: number;
    number: number;
    client: string;
    date: string;
    total: number;
    status: string;
    status_label: string;
    is_final: boolean;
};

type Props = {
    quotes: Paginated<QuoteSummary>;
    search: string;
    status: string | null;
    counts: Record<string, number>;
};

const tabs = [
    { value: null, label: 'Todas', key: 'all' },
    { value: 'draft', label: 'Borradores', key: 'draft' },
    { value: 'sent', label: 'Enviadas', key: 'sent' },
    { value: 'viewed', label: 'Vistas', key: 'viewed' },
    { value: 'accepted', label: 'Aceptadas', key: 'accepted' },
    { value: 'rejected', label: 'Rechazadas', key: 'rejected' },
    { value: 'expired', label: 'Vencidas', key: 'expired' },
];

const money = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
});

export default function Index({ quotes, search, status, counts }: Props) {
    const [preview, setPreview] = useState<QuoteSummary | null>(null);
    const filtered = search || status;

    const filter = (value: string | null) =>
        router.get(
            quoteRoutes.index.url(),
            { q: search || undefined, status: value ?? undefined },
            { preserveState: true, preserveScroll: true },
        );

    const newQuoteButton = (
        <Button
            className="bg-brand text-white shadow-md shadow-violet-500/25 hover:opacity-90"
            asChild
        >
            <Link href={quoteRoutes.create()}>
                <Plus />
                Nueva cotización
            </Link>
        </Button>
    );

    return (
        <>
            <Head title="Cotizaciones" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title="Cotizaciones"
                    description="Crea, envía y sigue tus cotizaciones."
                    actions={newQuoteButton}
                />

                {counts.all === 0 && !search ? (
                    <EmptyState
                        illustration={<QuotesIllustration />}
                        title="Crea tu primera cotización"
                        text="Agrega los ítems, el total se calcula solo y la envías por WhatsApp con un clic."
                        action={newQuoteButton}
                    />
                ) : (
                    <section className="space-y-4 rounded-2xl border bg-card p-4 shadow-sm sm:p-6">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                            <div
                                role="tablist"
                                aria-label="Filtrar por estado"
                                className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1"
                            >
                                {tabs.map((tab) => {
                                    const active = status === tab.value;

                                    return (
                                        <button
                                            key={tab.key}
                                            role="tab"
                                            aria-selected={active}
                                            onClick={() => filter(tab.value)}
                                            className={cn(
                                                'flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition',
                                                active
                                                    ? 'bg-primary text-primary-foreground'
                                                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                                            )}
                                        >
                                            {tab.label}
                                            <span
                                                className={cn(
                                                    'rounded-full px-1.5 text-xs',
                                                    active
                                                        ? 'bg-white/20'
                                                        : 'bg-muted',
                                                )}
                                            >
                                                {counts[tab.key] ?? 0}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                            <SearchInput
                                value={search}
                                placeholder="Buscar por número o cliente"
                                params={{ status: status ?? undefined }}
                            />
                        </div>

                        {quotes.data.length === 0 ? (
                            <EmptyState
                                illustration={<NoResultsIllustration />}
                                title="Sin resultados"
                                text={
                                    filtered
                                        ? 'No hay cotizaciones con estos filtros.'
                                        : 'Aún no hay cotizaciones.'
                                }
                            />
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b text-left text-muted-foreground">
                                            <th className="py-3 font-medium">
                                                No.
                                            </th>
                                            <th className="py-3 font-medium">
                                                Cliente
                                            </th>
                                            <th className="hidden py-3 font-medium sm:table-cell">
                                                Fecha
                                            </th>
                                            <th className="py-3 text-right font-medium">
                                                Total
                                            </th>
                                            <th className="py-3 pl-4 font-medium">
                                                Estado
                                            </th>
                                            <th className="py-3">
                                                <span className="sr-only">
                                                    Acciones
                                                </span>
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {quotes.data.map((quote) => (
                                            <tr
                                                key={quote.id}
                                                className="group cursor-pointer transition hover:bg-muted/40"
                                                onClick={() =>
                                                    router.visit(
                                                        quoteRoutes.show.url(
                                                            quote.id,
                                                        ),
                                                    )
                                                }
                                            >
                                                <td className="py-3 font-semibold">
                                                    {quote.number}
                                                </td>
                                                <td className="py-3 pr-4">
                                                    <Link
                                                        href={quoteRoutes.show(
                                                            quote.id,
                                                        )}
                                                        onClick={(e) =>
                                                            e.stopPropagation()
                                                        }
                                                        className="font-medium hover:text-primary"
                                                    >
                                                        {quote.client}
                                                    </Link>
                                                </td>
                                                <td className="hidden py-3 text-muted-foreground sm:table-cell">
                                                    {quote.date}
                                                </td>
                                                <td className="py-3 text-right font-semibold">
                                                    {money.format(quote.total)}
                                                </td>
                                                <td className="py-3 pl-4">
                                                    <QuoteStatusBadge
                                                        status={quote.status}
                                                        label={
                                                            quote.status_label
                                                        }
                                                    />
                                                </td>
                                                <td
                                                    className="py-3"
                                                    onClick={(e) =>
                                                        e.stopPropagation()
                                                    }
                                                >
                                                    <div className="flex items-center justify-end gap-1">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="text-[#128c7e] hover:text-[#128c7e]"
                                                            asChild
                                                        >
                                                            <a
                                                                href={quoteRoutes.whatsapp.url(
                                                                    quote.id,
                                                                )}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                aria-label={`Enviar la No. ${quote.number} por WhatsApp`}
                                                                onClick={() =>
                                                                    setTimeout(
                                                                        () =>
                                                                            router.reload(
                                                                                {
                                                                                    only: [
                                                                                        'quotes',
                                                                                        'counts',
                                                                                    ],
                                                                                },
                                                                            ),
                                                                        1000,
                                                                    )
                                                                }
                                                            >
                                                                <WhatsAppIcon />
                                                            </a>
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            aria-label={`Ver PDF de la No. ${quote.number}`}
                                                            onClick={() =>
                                                                setPreview(
                                                                    quote,
                                                                )
                                                            }
                                                        >
                                                            <Eye />
                                                        </Button>
                                                        <ChevronRight className="size-4 text-muted-foreground transition group-hover:translate-x-0.5" />
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        <Pagination page={quotes} noun="cotizaciones" />
                    </section>
                )}
            </div>

            <PdfPreviewDialog
                url={preview ? quoteRoutes.pdf.url(preview.id) : null}
                title={preview ? `Cotización No. ${preview.number}` : ''}
                onClose={() => setPreview(null)}
            />
        </>
    );
}

Index.layout = {
    breadcrumbs: [{ title: 'Cotizaciones', href: quoteRoutes.index() }],
};
