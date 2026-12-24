import { Head, useForm } from '@inertiajs/react';
import { Landmark } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import { QuoteBreakdown } from '@/components/quote-breakdown';
import { QuoteStatusBadge } from '@/components/quote-status-badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { celebrate } from '@/lib/confetti';
import { Label } from '@/components/ui/label';
import type { Breakdown } from '@/lib/quote';
import { privacy } from '@/routes';
import quoteRoutes from '@/routes/quotes';

type Props = {
    business: {
        name: string;
        document: string | null;
        regime: string | null;
        phone: string | null;
        address: string | null;
        logo: string | null;
        payment: {
            bank_name: string | null;
            bank_account_type: string | null;
            bank_account_number: string | null;
            payment_notes: string | null;
        } | null;
    };
    quote: {
        public_id: string;
        number: number;
        client: string;
        date: string;
        valid_until: string | null;
        terms: string | null;
        items: {
            description: string;
            quantity: string;
            unit_price: string;
            tax_rate: string;
            tax_label: string;
            discount_rate: string;
            line_total: number;
        }[];
        total: number;
        breakdown: Breakdown;
        status: string;
        status_label: string;
        can_respond: boolean;
        evidence: Evidence | null;
    };
};

export type Evidence = {
    at: string;
    name: string | null;
    document: string | null;
    note: string | null;
    ip: string | null;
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
    const { data, setData, post, processing, errors, clearErrors } = useForm({
        status: '',
        name: '',
        document: '',
        consent: false,
        note: '',
    });

    const open = (value: keyof typeof answers) => {
        clearErrors();
        setData('status', value);
        setAnswer(value);
    };

    const confirm = (e: FormEvent) => {
        e.preventDefault();
        post(quoteRoutes.shared.respond.url(quote.public_id), {
            preserveScroll: true,
            onSuccess: () => {
                // Celebra solo cuando el cliente acepta
                if (data.status === 'accepted') {
                    celebrate();
                }

                setAnswer(null);
            },
        });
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
                                                {Number(item.discount_rate) >
                                                    0 && (
                                                    <span className="ml-2 text-xs font-medium text-emerald-600">
                                                        (−
                                                        {Number(
                                                            item.discount_rate,
                                                        )}
                                                        %)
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
                                        onClick={() => open('accepted')}
                                    >
                                        Aceptar cotización
                                    </Button>
                                    <Button
                                        size="lg"
                                        variant="outline"
                                        onClick={() => open('rejected')}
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
                        {quote.evidence?.name && (
                            <p className="text-xs text-muted-foreground">
                                Respuesta registrada por {quote.evidence.name}
                                {quote.evidence.document &&
                                    ` (${quote.evidence.document})`}{' '}
                                el {quote.evidence.at}.
                            </p>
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

                    {business.payment && (
                        <div className="space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-sm dark:border-emerald-900 dark:bg-emerald-950/40">
                            <h2 className="flex items-center gap-2 font-semibold text-emerald-800 dark:text-emerald-200">
                                <Landmark className="size-5" />
                                Datos para el pago
                            </h2>
                            {business.payment.bank_account_number && (
                                <p>
                                    {business.payment.bank_name} · Cuenta de{' '}
                                    {business.payment.bank_account_type ===
                                    'checking'
                                        ? 'corriente'
                                        : 'ahorros'}{' '}
                                    <strong>
                                        {business.payment.bank_account_number}
                                    </strong>
                                </p>
                            )}
                            {business.payment.payment_notes && (
                                <p>{business.payment.payment_notes}</p>
                            )}
                            <p className="text-xs text-muted-foreground">
                                A nombre de {business.name}
                                {business.document && ` · ${business.document}`}
                            </p>
                        </div>
                    )}
                </div>
            </div>

            <Dialog
                open={answer !== null}
                onOpenChange={(open) => !open && setAnswer(null)}
            >
                {answer && (
                    <DialogContent>
                        <form onSubmit={confirm} className="space-y-4">
                            <DialogTitle>{answers[answer].title}</DialogTitle>
                            <DialogDescription>
                                {answers[answer].description}
                            </DialogDescription>

                            {answer === 'accepted' ? (
                                <>
                                    <div className="grid gap-2">
                                        <Label htmlFor="name">
                                            Tu nombre completo
                                        </Label>
                                        <Input
                                            id="name"
                                            value={data.name}
                                            autoFocus
                                            onChange={(e) =>
                                                setData('name', e.target.value)
                                            }
                                        />
                                        <InputError message={errors.name} />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="document">
                                            Cédula o NIT
                                        </Label>
                                        <Input
                                            id="document"
                                            value={data.document}
                                            inputMode="numeric"
                                            onChange={(e) =>
                                                setData(
                                                    'document',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                        <InputError message={errors.document} />
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Checkbox
                                            id="consent"
                                            checked={data.consent}
                                            onCheckedChange={(checked) =>
                                                setData(
                                                    'consent',
                                                    checked === true,
                                                )
                                            }
                                            className="mt-0.5"
                                        />
                                        <Label
                                            htmlFor="consent"
                                            className="text-sm leading-snug font-normal text-muted-foreground"
                                        >
                                            Autorizo el tratamiento de mis datos
                                            para registrar esta aceptación,
                                            según la{' '}
                                            <a
                                                href={privacy.url()}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="text-primary underline"
                                            >
                                                política de privacidad
                                            </a>
                                            .
                                        </Label>
                                    </div>
                                    <InputError message={errors.consent} />
                                    <p className="text-xs text-muted-foreground">
                                        Guardaremos la fecha, la hora y tu
                                        dirección IP como constancia.
                                    </p>
                                </>
                            ) : (
                                <div className="grid gap-2">
                                    <Label htmlFor="note">
                                        ¿Qué podríamos mejorar? (opcional)
                                    </Label>
                                    <textarea
                                        id="note"
                                        rows={3}
                                        value={data.note}
                                        onChange={(e) =>
                                            setData('note', e.target.value)
                                        }
                                        placeholder="Ej.: el precio está alto, necesito otra fecha..."
                                        className="rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                                    />
                                    <InputError message={errors.note} />
                                </div>
                            )}

                            <DialogFooter className="gap-2">
                                <DialogClose asChild>
                                    <Button type="button" variant="secondary">
                                        Volver
                                    </Button>
                                </DialogClose>
                                <Button
                                    type="submit"
                                    variant={
                                        answer === 'rejected'
                                            ? 'destructive'
                                            : 'default'
                                    }
                                    disabled={processing}
                                >
                                    {answers[answer].button}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                )}
            </Dialog>
        </>
    );
}
