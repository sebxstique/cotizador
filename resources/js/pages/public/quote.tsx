import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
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
import type { Breakdown } from '@/lib/quote';
import quoteRoutes from '@/routes/quotes';

type Props = {
    business: {
        name: string;
        document: string | null;
        regime: string | null;
        phone: string | null;
        address: string | null;
        logo: string | null;
    };
    quote: {
        public_id: string;
        number: number;
        client: string;
        date: string;
        valid_until: string | null;
        items: {
            description: string;
            quantity: string;
            unit_price: string;
            tax_rate: string;
            tax_label: string;
            line_total: number;
        }[];
        total: number;
        breakdown: Breakdown;
        status: string;
        status_label: string;
        can_respond: boolean;
    };
};

const money = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
});

const answers = {
    accepted: {
        title: '¿Aceptar la cotización?',
        description: 'Le avisaremos al negocio que aceptaste esta propuesta.',
        button: 'Sí, aceptar',
    },
    rejected: {
        title: '¿Rechazar la cotización?',
        description: 'Le avisaremos al negocio que no vas a continuar.',
        button: 'Sí, rechazar',
    },
};

const messages: Record<string, string> = {
    accepted: '¡Gracias! Aceptaste esta cotización.',
    rejected: 'Rechazaste esta cotización.',
    expired: 'Esta cotización ya venció. Contacta al negocio para una nueva.',
    draft: 'El negocio está actualizando esta cotización.',
};

export default function PublicQuote({ business, quote }: Props) {
    const [answer, setAnswer] = useState<keyof typeof answers | null>(null);
    const [processing, setProcessing] = useState(false);

    const confirm = () => {
        if (!answer) {
            return;
        }

        router.post(
            quoteRoutes.shared.respond.url(quote.public_id),
            { status: answer },
            {
                preserveScroll: true,
                onStart: () => setProcessing(true),
                onFinish: () => {
                    setProcessing(false);
                    setAnswer(null);
                },
            },
        );
    };

    return (
        <>
            <Head title={`Cotización No. ${quote.number}`} />

            <div className="min-h-screen bg-muted/40 px-4 py-8 sm:py-12">
                <div className="mx-auto max-w-3xl space-y-6">
                    <div className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
                        <div className="flex items-start justify-between gap-4 border-b pb-6">
                            <div className="space-y-1 text-sm text-muted-foreground">
                                <p className="text-lg font-semibold text-foreground">
                                    {business.name}
                                </p>
                                {business.document && (
                                    <p>
                                        {business.document} · {business.regime}
                                    </p>
                                )}
                                {business.phone && <p>Tel: {business.phone}</p>}
                                {business.address && <p>{business.address}</p>}
                            </div>
                            {business.logo && (
                                <img
                                    src={business.logo}
                                    alt={business.name}
                                    className="max-h-16 max-w-40 object-contain"
                                />
                            )}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 py-6">
                            <div>
                                <h1 className="text-2xl font-bold">
                                    Cotización No. {quote.number}
                                </h1>
                                <p className="text-sm text-muted-foreground">
                                    Para {quote.client} · {quote.date}
                                    {quote.valid_until &&
                                        ` · Válida hasta ${quote.valid_until}`}
                                </p>
                            </div>
                            <QuoteStatusBadge
                                status={quote.status}
                                label={quote.status_label}
                            />
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b text-left text-muted-foreground">
                                        <th className="py-2 font-medium">
                                            Descripción
                                        </th>
                                        <th className="py-2 text-right font-medium">
                                            Cant.
                                        </th>
                                        <th className="py-2 text-right font-medium">
                                            Precio
                                        </th>
                                        <th className="py-2 text-right font-medium">
                                            Imp.
                                        </th>
                                        <th className="py-2 text-right font-medium">
                                            Subtotal
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {quote.items.map((item, index) => (
                                        <tr key={index} className="border-b">
                                            <td className="py-3">
                                                {item.description}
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
                                            <td className="py-3 text-right">
                                                {money.format(item.line_total)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <QuoteBreakdown
                            breakdown={quote.breakdown}
                            className="mt-6 ml-auto max-w-xs"
                        />
                    </div>

                    <div className="flex flex-col items-center gap-4 rounded-2xl border bg-card p-6 text-center shadow-sm">
                        {quote.can_respond ? (
                            <>
                                <p className="text-muted-foreground">
                                    ¿Qué te parece esta propuesta?
                                </p>
                                <div className="flex flex-wrap justify-center gap-3">
                                    <Button
                                        size="lg"
                                        onClick={() => setAnswer('accepted')}
                                    >
                                        Aceptar cotización
                                    </Button>
                                    <Button
                                        size="lg"
                                        variant="outline"
                                        onClick={() => setAnswer('rejected')}
                                    >
                                        Rechazar
                                    </Button>
                                </div>
                            </>
                        ) : (
                            messages[quote.status] && (
                                <p className="font-medium">
                                    {messages[quote.status]}
                                </p>
                            )
                        )}
                        <a
                            href={quoteRoutes.shared.pdf.url(quote.public_id)}
                            target="_blank"
                            rel="noreferrer"
                            className="text-sm underline"
                        >
                            Descargar PDF
                        </a>
                    </div>
                </div>
            </div>

            <Dialog
                open={answer !== null}
                onOpenChange={(open) => !open && setAnswer(null)}
            >
                {answer && (
                    <DialogContent>
                        <DialogTitle>{answers[answer].title}</DialogTitle>
                        <DialogDescription>
                            {answers[answer].description}
                        </DialogDescription>
                        <DialogFooter className="gap-2">
                            <DialogClose asChild>
                                <Button variant="secondary">Volver</Button>
                            </DialogClose>
                            <Button
                                variant={
                                    answer === 'rejected'
                                        ? 'destructive'
                                        : 'default'
                                }
                                disabled={processing}
                                onClick={confirm}
                            >
                                {answers[answer].button}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                )}
            </Dialog>
        </>
    );
}
