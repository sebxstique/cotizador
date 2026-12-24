import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { DocumentFields } from '@/components/document-fields';
import InputError from '@/components/input-error';
import { PageHeader } from '@/components/page-header';
import { QuoteStatusBadge } from '@/components/quote-status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import clientRoutes from '@/routes/clients';
import quoteRoutes from '@/routes/quotes';

type Client = {
    id: number;
    name: string;
    document_type: string | null;
    document_number: string | null;
    phone: string | null;
    email: string | null;
    address: string | null;
    city: string | null;
};

type QuoteSummary = {
    id: number;
    number: number;
    total: number;
    status: string;
    status_label: string;
};

const fields = [
    {
        key: 'name',
        label: 'Nombre',
        type: 'text',
        placeholder: 'Ej.: Laura Gómez o Café La Montaña',
        hint: null,
    },
    {
        key: 'phone',
        label: 'Celular',
        type: 'tel',
        placeholder: 'Ej.: 300 123 4567',
        hint: 'Lo usamos para enviarle las cotizaciones por WhatsApp.',
    },
    {
        key: 'email',
        label: 'Correo',
        type: 'email',
        placeholder: 'Ej.: laura@correo.com',
        hint: null,
    },
    {
        key: 'address',
        label: 'Dirección',
        type: 'text',
        placeholder: 'Ej.: Carrera 7 # 45-10',
        hint: null,
    },
    {
        key: 'city',
        label: 'Ciudad',
        type: 'text',
        placeholder: 'Ej.: Medellín',
        hint: null,
    },
] as const;

type Field = (typeof fields)[number];

const money = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
});

export default function ClientForm({
    client,
    quotes = [],
    forQuote = false,
}: {
    client: Client | null;
    quotes?: QuoteSummary[];
    forQuote?: boolean;
}) {
    const { data, setData, post, put, processing, errors } = useForm({
        name: client?.name ?? '',
        document_type: client?.document_type ?? '',
        document_number: client?.document_number ?? '',
        phone: client?.phone ?? '',
        email: client?.email ?? '',
        address: client?.address ?? '',
        city: client?.city ?? '',
        // Al guardar vuelve a la cotización que se estaba creando
        for_quote: forQuote,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();

        if (client) {
            put(clientRoutes.update.url(client.id));
        } else {
            post(clientRoutes.store.url());
        }
    };

    const renderField = ({ key, label, type, placeholder, hint }: Field) => (
        <div key={key} className="grid gap-2">
            <Label htmlFor={key}>{label}</Label>
            <Input
                id={key}
                type={type}
                value={data[key]}
                placeholder={placeholder}
                autoFocus={key === 'name'}
                onChange={(e) => setData(key, e.target.value)}
            />
            {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
            <InputError message={errors[key]} />
        </div>
    );

    const title = client ? 'Editar cliente' : 'Nuevo cliente';

    return (
        <>
            <Head title={title} />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title={title}
                    description={
                        client
                            ? client.name
                            : 'Guarda sus datos una vez y úsalos en todas sus cotizaciones.'
                    }
                />

                <div className="grid gap-6 lg:grid-cols-3">
                    <form
                        onSubmit={submit}
                        className="space-y-5 rounded-2xl border bg-card p-6 shadow-sm lg:col-span-2"
                    >
                        {renderField(fields[0])}
                        <DocumentFields
                            optional
                            type={data.document_type}
                            number={data.document_number}
                            onTypeChange={(value) =>
                                setData((previous) => ({
                                    ...previous,
                                    document_type: value,
                                    // Sin tipo no hay número
                                    document_number: value
                                        ? previous.document_number
                                        : '',
                                }))
                            }
                            onNumberChange={(value) =>
                                setData('document_number', value)
                            }
                            errors={errors}
                        />
                        <div className="grid gap-5 sm:grid-cols-2">
                            {fields.slice(1).map(renderField)}
                        </div>

                        <div className="flex gap-2 pt-2">
                            <Button
                                type="submit"
                                disabled={processing}
                                className="bg-brand text-white hover:opacity-90"
                            >
                                {client ? 'Guardar cambios' : 'Crear cliente'}
                            </Button>
                            <Button variant="outline" asChild>
                                <Link
                                    href={
                                        forQuote
                                            ? quoteRoutes.create()
                                            : clientRoutes.index()
                                    }
                                >
                                    Cancelar
                                </Link>
                            </Button>
                        </div>
                    </form>

                    {client && (
                        <aside className="space-y-3 rounded-2xl border bg-card p-6 shadow-sm">
                            <h2 className="font-semibold">
                                Últimas cotizaciones
                            </h2>
                            {quotes.length === 0 ? (
                                <p className="text-sm text-muted-foreground">
                                    Aún no le has cotizado a este cliente.
                                </p>
                            ) : (
                                <ul className="divide-y">
                                    {quotes.map((quote) => (
                                        <li
                                            key={quote.id}
                                            className="flex items-center justify-between gap-2 py-2.5 text-sm"
                                        >
                                            <span className="font-medium">
                                                No. {quote.number}
                                            </span>
                                            <span className="flex items-center gap-2">
                                                {money.format(quote.total)}
                                                <QuoteStatusBadge
                                                    status={quote.status}
                                                    label={quote.status_label}
                                                />
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </aside>
                    )}
                </div>
            </div>
        </>
    );
}

ClientForm.layout = {
    breadcrumbs: [{ title: 'Clientes', href: clientRoutes.index() }],
};
