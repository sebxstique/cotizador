import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    Check,
    Copy,
    Eye,
    ExternalLink,
    History,
    Link2,
    Mail,
    Pencil,
    Phone,
    Receipt,
    Trash2,
    X,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { PdfPreviewDialog } from '@/components/pdf-preview-dialog';
import { QuoteBreakdown } from '@/components/quote-breakdown';
import { QuoteStatusBadge } from '@/components/quote-status-badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
} from '@/components/ui/dialog';
import { WhatsAppIcon } from '@/components/whatsapp-icon';
import type { Breakdown } from '@/lib/quote';
import { cn } from '@/lib/utils';
import clientRoutes from '@/routes/clients';
import quoteRoutes from '@/routes/quotes';

type Props = {
    quote: {
        id: number;
        number: number;
        client: string;
        client_id: number;
        client_phone: string | null;
        client_email: string | null;
        date: string;
        valid_until: string | null;
        terms: string | null;
        status: string;
        status_label: string;
        is_final: boolean;
        can_mark: boolean;
        view_count: number;
        follow_ups: { key: string; label: string; text: string }[];
        events: {
            id: number;
            type: string;
            label: string;
            detail: string | null;
            at: string;
            ago: string;
        }[];
        evidence: {
            at: string;
            name: string | null;
            document: string | null;
            note: string | null;
            ip: string | null;
        } | null;
        public_url: string;
        total: number;
        breakdown: Breakdown;
        items: {
            id: number;
            description: string;
            quantity: string;
            unit_price: string;
            tax_rate: string;
            tax_label: string;
            discount_rate: string;
            line_total: number;
        }[];
    };
};

const money = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 2,
});

const steps = ['Creada', 'Enviada', 'Vista', 'Respondida'];

const eventColors: Record<string, string> = {
    created: 'bg-slate-400',
    updated: 'bg-slate-400',
    sent: 'bg-sky-500',
    viewed: 'bg-violet-500',
    followed_up: 'bg-[#25d366]',
    accepted: 'bg-emerald-500',
    rejected: 'bg-rose-500',
};

const progress: Record<string, { step: number; hint: string }> = {
    draft: {
        step: 0,
        hint: 'Envíala por WhatsApp o copia el enlace para que tu cliente la vea.',
    },
    sent: {
        step: 1,
        hint: 'Esperando a que tu cliente abra el enlace.',
    },
    viewed: {
        step: 2,
        hint: 'Tu cliente ya la vio. Es un buen momento para escribirle.',
    },
    accepted: {
        step: 3,
        hint: '¡Felicitaciones! Tu cliente aceptó la cotización.',
    },
    rejected: {
        step: 3,
        hint: 'Tu cliente la rechazó. Puedes preguntarle qué ajustar y crear una nueva.',
    },
    expired: {
        step: 3,
        hint: 'Venció sin respuesta. Edítala con una nueva fecha y reenvíala.',
    },
};

export default function ShowQuote({ quote }: Props) {
    const [deleting, setDeleting] = useState(false);
    const [preview, setPreview] = useState<{
        url: string;
        title: string;
    } | null>(null);
    const current = progress[quote.status] ?? progress.draft;

    const reloadSoon = () =>
        setTimeout(() => router.reload({ only: ['quote'] }), 1000);

    // Copiar el enlace también cuenta como enviarla
    const copyLink = async () => {
        await navigator.clipboard.writeText(quote.public_url);
        toast.success('Enlace copiado. Pégalo donde quieras enviarlo.');
        router.patch(
            quoteRoutes.sent.url(quote.id),
            {},
            { preserveScroll: true },
        );
    };

    const mark = (status: 'accepted' | 'rejected') =>
        router.patch(
            quoteRoutes.status.url(quote.id),
            { status },
            { preserveScroll: true },
        );

    return (
        <>
            <Head title={`Cotización No. ${quote.number}`} />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <div className="space-y-4">
                    <Link
                        href={quoteRoutes.index()}
                        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft className="size-4" />
                        Cotizaciones
                    </Link>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-3">
                                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                                    Cotización No. {quote.number}
                                </h1>
                                <QuoteStatusBadge
                                    status={quote.status}
                                    label={quote.status_label}
                                />
                            </div>
                            <p className="text-muted-foreground">
                                Para {quote.client} · {quote.date}
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <Button
                                className="bg-[#25d366] text-white shadow-md shadow-green-500/25 hover:bg-[#1ebe5b]"
                                asChild
                            >
                                <a
                                    href={quoteRoutes.whatsapp.url(quote.id)}
                                    target="_blank"
                                    rel="noreferrer"
                                    onClick={reloadSoon}
                                >
                                    <WhatsAppIcon className="size-4" />
                                    {quote.status === 'draft'
                                        ? 'Enviar por WhatsApp'
                                        : 'Reenviar por WhatsApp'}
                                </a>
                            </Button>
                            <Button variant="outline" onClick={copyLink}>
                                <Link2 />
                                Copiar enlace
                            </Button>
                            <Button
                                variant="outline"
                                onClick={() =>
                                    setPreview({
                                        url: quoteRoutes.pdf.url(quote.id),
                                        title: `Cotización No. ${quote.number}`,
                                    })
                                }
                            >
                                <Eye />
                                Ver PDF
                            </Button>
                            {quote.status === 'accepted' && (
                                <Button
                                    className="bg-brand text-white hover:opacity-90"
                                    onClick={() =>
                                        setPreview({
                                            url: quoteRoutes.collection.url(
                                                quote.id,
                                            ),
                                            title: `Cuenta de cobro No. ${quote.number}`,
                                        })
                                    }
                                >
                                    <Receipt />
                                    Cuenta de cobro
                                </Button>
                            )}
                        </div>
                    </div>
                </div>

                <div className="grid items-start gap-6 lg:grid-cols-3">
                    <section className="rounded-2xl border bg-card p-6 shadow-sm lg:col-span-2">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b text-left text-muted-foreground">
                                        <th className="py-3 font-medium">
                                            Descripción
                                        </th>
                                        <th className="py-3 text-right font-medium">
                                            Cant.
                                        </th>
                                        <th className="py-3 text-right font-medium">
                                            Precio
                                        </th>
                                        <th className="py-3 text-right font-medium">
                                            IVA
                                        </th>
                                        <th className="py-3 text-right font-medium">
                                            Subtotal
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {quote.items.map((item) => (
                                        <tr key={item.id}>
                                            <td className="py-3">
                                                {item.description}
                                                {Number(item.discount_rate) >
                                                    0 && (
                                                    <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                                                        −
                                                        {Number(
                                                            item.discount_rate,
                                                        )}
                                                        %
                                                    </span>
                                                )}
                                            </td>
                                            <td className="py-3 text-right">
                                                {Number(item.quantity)}
                                            </td>
                                            <td className="py-3 text-right">
                                                {money.format(
                                                    Number(item.unit_price),
                                                )}
                                            </td>
                                            <td className="py-3 text-right">
                                                {item.tax_label}
                                                {Number(item.tax_rate) > 0 &&
                                                    ` ${Number(item.tax_rate)}%`}
                                            </td>
                                            <td className="py-3 text-right font-medium">
                                                {money.format(item.line_total)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <QuoteBreakdown
                            breakdown={quote.breakdown}
                            className="mt-4 ml-auto max-w-xs"
                        />

                        {quote.valid_until && (
                            <p className="mt-4 text-sm text-muted-foreground">
                                Válida hasta el{' '}
                                {quote.valid_until
                                    .split('-')
                                    .reverse()
                                    .join('/')}
                            </p>
                        )}

                        {quote.terms && (
                            <div className="mt-6 rounded-xl bg-muted/50 p-4 text-sm">
                                <p className="mb-1 font-semibold">
                                    Condiciones comerciales
                                </p>
                                <p className="whitespace-pre-line text-muted-foreground">
                                    {quote.terms}
                                </p>
                            </div>
                        )}
                    </section>

                    <aside className="space-y-6">
                        <section className="rounded-2xl border bg-card p-6 shadow-sm">
                            <h2 className="font-semibold">Seguimiento</h2>
                            <ol className="mt-4 space-y-3">
                                {steps.map((step, i) => {
                                    const done = i <= current.step;
                                    const label =
                                        i === 3 && current.step === 3
                                            ? quote.status_label
                                            : step;

                                    return (
                                        <li
                                            key={step}
                                            className="flex items-center gap-3 text-sm"
                                        >
                                            <span
                                                className={cn(
                                                    'flex size-7 items-center justify-center rounded-full border text-xs font-bold',
                                                    done
                                                        ? 'bg-brand border-transparent text-white'
                                                        : 'text-muted-foreground',
                                                )}
                                            >
                                                {done ? (
                                                    <Check className="size-4" />
                                                ) : (
                                                    i + 1
                                                )}
                                            </span>
                                            <span
                                                className={cn(
                                                    done
                                                        ? 'font-medium'
                                                        : 'text-muted-foreground',
                                                )}
                                            >
                                                {label}
                                            </span>
                                        </li>
                                    );
                                })}
                            </ol>
                            <p className="mt-4 rounded-xl bg-muted/60 p-3 text-sm">
                                {current.hint}
                            </p>

                            {quote.view_count > 0 && (
                                <p className="mt-3 flex items-center gap-2 text-sm text-violet-700 dark:text-violet-300">
                                    <Eye className="size-4" />
                                    Tu cliente la ha abierto{' '}
                                    {quote.view_count === 1
                                        ? '1 vez'
                                        : `${quote.view_count} veces`}
                                </p>
                            )}

                            {quote.evidence && (
                                <div className="mt-4 space-y-1 rounded-xl border p-3 text-xs text-muted-foreground">
                                    <p className="font-semibold text-foreground">
                                        Constancia de respuesta
                                    </p>
                                    {quote.evidence.name && (
                                        <p>
                                            {quote.evidence.name}
                                            {quote.evidence.document &&
                                                ` · ${quote.evidence.document}`}
                                        </p>
                                    )}
                                    <p>
                                        {quote.evidence.at}
                                        {quote.evidence.ip &&
                                            ` · IP ${quote.evidence.ip}`}
                                    </p>
                                    {quote.evidence.note && (
                                        <p className="pt-1 text-foreground italic">
                                            “{quote.evidence.note}”
                                        </p>
                                    )}
                                </div>
                            )}

                            {quote.can_mark && (
                                <div className="mt-4 space-y-2">
                                    <p className="text-xs text-muted-foreground">
                                        ¿Te respondió por otro medio?
                                    </p>
                                    <div className="flex gap-2">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="flex-1"
                                            onClick={() => mark('accepted')}
                                        >
                                            <Check />
                                            Aceptada
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="flex-1"
                                            onClick={() => mark('rejected')}
                                        >
                                            <X />
                                            Rechazada
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </section>

                        {quote.follow_ups.length > 0 && (
                            <section className="space-y-3 rounded-2xl border border-[#25d366]/30 bg-[#25d366]/5 p-6 shadow-sm">
                                <h2 className="flex items-center gap-2 font-semibold">
                                    <WhatsAppIcon className="size-4 text-[#128c7e]" />
                                    Hacer seguimiento
                                </h2>
                                {quote.follow_ups.map((followUp) => (
                                    <div
                                        key={followUp.key}
                                        className="space-y-2 rounded-xl border bg-card p-3"
                                    >
                                        <p className="line-clamp-3 text-xs text-muted-foreground">
                                            {followUp.text}
                                        </p>
                                        <Button
                                            size="sm"
                                            className="w-full bg-[#25d366] text-white hover:bg-[#1ebe5b]"
                                            asChild
                                        >
                                            <a
                                                href={quoteRoutes.followup.url(
                                                    quote.id,
                                                    {
                                                        query: {
                                                            template:
                                                                followUp.key,
                                                        },
                                                    },
                                                )}
                                                target="_blank"
                                                rel="noreferrer"
                                                onClick={reloadSoon}
                                            >
                                                {followUp.label}
                                            </a>
                                        </Button>
                                    </div>
                                ))}
                            </section>
                        )}

                        <section className="rounded-2xl border bg-card p-6 shadow-sm">
                            <h2 className="flex items-center gap-2 font-semibold">
                                <History className="size-4" />
                                Actividad
                            </h2>
                            <ol className="relative mt-4 space-y-4 border-l pl-5">
                                {quote.events.map((event) => (
                                    <li key={event.id} className="relative">
                                        <span
                                            className={cn(
                                                'absolute top-1 -left-[1.6rem] size-2.5 rounded-full ring-4 ring-card',
                                                eventColors[event.type] ??
                                                    'bg-muted-foreground',
                                            )}
                                        />
                                        <p className="text-sm font-medium">
                                            {event.label}
                                            {event.detail && (
                                                <span className="font-normal text-muted-foreground">
                                                    {' '}
                                                    · {event.detail}
                                                </span>
                                            )}
                                        </p>
                                        <p
                                            className="text-xs text-muted-foreground"
                                            title={event.at}
                                        >
                                            {event.ago}
                                        </p>
                                    </li>
                                ))}
                            </ol>
                        </section>

                        <section className="space-y-3 rounded-2xl border bg-card p-6 text-sm shadow-sm">
                            <div className="flex items-center justify-between">
                                <h2 className="font-semibold">Cliente</h2>
                                <Link
                                    href={clientRoutes.edit(quote.client_id)}
                                    className="text-primary hover:underline"
                                >
                                    Ver
                                </Link>
                            </div>
                            <p className="font-medium">{quote.client}</p>
                            {quote.client_phone && (
                                <p className="flex items-center gap-2 text-muted-foreground">
                                    <Phone className="size-4" />
                                    {quote.client_phone}
                                </p>
                            )}
                            {quote.client_email && (
                                <p className="flex items-center gap-2 text-muted-foreground">
                                    <Mail className="size-4" />
                                    {quote.client_email}
                                </p>
                            )}
                        </section>

                        <section className="flex flex-col gap-2 rounded-2xl border bg-card p-4 shadow-sm">
                            <Button
                                variant="ghost"
                                className="justify-start"
                                asChild
                            >
                                <a
                                    href={quote.public_url}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    <ExternalLink />
                                    Ver como la ve tu cliente
                                </a>
                            </Button>
                            {!quote.is_final && (
                                <Button
                                    variant="ghost"
                                    className="justify-start"
                                    asChild
                                >
                                    <Link href={quoteRoutes.edit(quote.id)}>
                                        <Pencil />
                                        Editar
                                    </Link>
                                </Button>
                            )}
                            <Button
                                variant="ghost"
                                className="justify-start"
                                onClick={() =>
                                    router.post(
                                        quoteRoutes.duplicate.url(quote.id),
                                    )
                                }
                            >
                                <Copy />
                                Duplicar
                            </Button>
                            <Button
                                variant="ghost"
                                className="justify-start text-destructive hover:text-destructive"
                                onClick={() => setDeleting(true)}
                            >
                                <Trash2 />
                                Eliminar
                            </Button>
                        </section>
                    </aside>
                </div>
            </div>

            <PdfPreviewDialog
                url={preview?.url ?? null}
                title={preview?.title ?? ''}
                onClose={() => setPreview(null)}
            />

            <Dialog open={deleting} onOpenChange={setDeleting}>
                <DialogContent>
                    <DialogTitle>
                        ¿Eliminar la cotización No. {quote.number}?
                    </DialogTitle>
                    <DialogDescription>
                        Se eliminarán también sus ítems y el enlace dejará de
                        funcionar. Esta acción no se puede deshacer.
                    </DialogDescription>
                    <DialogFooter className="gap-2">
                        <DialogClose asChild>
                            <Button variant="secondary">Cancelar</Button>
                        </DialogClose>
                        <Button
                            variant="destructive"
                            onClick={() =>
                                router.delete(quoteRoutes.destroy.url(quote.id))
                            }
                        >
                            Eliminar
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

ShowQuote.layout = {
    breadcrumbs: [{ title: 'Cotizaciones', href: quoteRoutes.index() }],
};
