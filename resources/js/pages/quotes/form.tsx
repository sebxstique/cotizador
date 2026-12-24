import { Head, Link, useForm } from '@inertiajs/react';
import { AlertTriangle, Plus, Trash2, UserPlus } from 'lucide-react';
import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { lineTotal, quoteSubtotal, quoteTotal } from '@/lib/quote';
import clientRoutes from '@/routes/clients';
import quoteRoutes from '@/routes/quotes';

type Item = {
    description: string;
    quantity: string;
    unit_price: string;
    tax_rate: string;
};

type Props = {
    quote: {
        id: number;
        number: number;
        status: string;
        client_id: number;
        valid_until: string | null;
        items: Record<keyof Item, string | number>[];
    } | null;
    clients: { id: number; name: string; phone: string | null }[];
    selectedClient: number | null;
};

// IVA general en Colombia
const emptyItem: Item = {
    description: '',
    quantity: '1',
    unit_price: '',
    tax_rate: '19',
};

const money = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 2,
});

// Fecha local en formato AAAA-MM-DD, a N días de hoy
const daysFromToday = (days: number) => {
    const date = new Date();
    date.setDate(date.getDate() + days);

    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, '0'),
        String(date.getDate()).padStart(2, '0'),
    ].join('-');
};

export default function QuoteForm({ quote, clients, selectedClient }: Props) {
    const { data, setData, post, put, processing, errors } = useForm({
        client_id: String(quote?.client_id ?? selectedClient ?? ''),
        valid_until: quote?.valid_until ?? daysFromToday(15),
        // Los decimales llegan como texto, ej. "2.00"
        items: quote
            ? quote.items.map((item) => ({
                  description: String(item.description),
                  quantity: String(Number(item.quantity)),
                  unit_price: String(Number(item.unit_price)),
                  tax_rate: String(Number(item.tax_rate)),
              }))
            : [{ ...emptyItem }],
    });
    const allErrors = errors as Record<string, string>;

    const subtotal = quoteSubtotal(data.items);
    const total = quoteTotal(data.items);

    const setItem = (index: number, key: keyof Item, value: string) =>
        setData(
            'items',
            data.items.map((item, i) =>
                i === index ? { ...item, [key]: value } : item,
            ),
        );

    const submit = (e: FormEvent) => {
        e.preventDefault();

        if (quote) {
            put(quoteRoutes.update.url(quote.id));
        } else {
            post(quoteRoutes.store.url());
        }
    };

    const title = quote
        ? `Editar cotización No. ${quote.number}`
        : 'Nueva cotización';

    return (
        <>
            <Head title={title} />

            <form onSubmit={submit} className="flex flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title={title}
                    description="Agrega los ítems y el total se calcula solo."
                />

                {quote && quote.status !== 'draft' && (
                    <div className="flex gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                        <AlertTriangle className="size-5 shrink-0" />
                        Esta cotización ya fue enviada. Al guardar volverá a
                        borrador y deberás enviarla de nuevo para que tu cliente
                        vea los cambios.
                    </div>
                )}

                <div className="grid items-start gap-6 lg:grid-cols-3">
                    <div className="space-y-6 lg:col-span-2">
                        <section className="space-y-5 rounded-2xl border bg-card p-6 shadow-sm">
                            <h2 className="text-lg font-semibold">
                                Cliente y validez
                            </h2>

                            {clients.length === 0 ? (
                                <div className="flex flex-col items-start gap-3 rounded-xl border border-dashed p-4 text-sm">
                                    <p className="text-muted-foreground">
                                        Primero agrega a quién le vas a cotizar.
                                    </p>
                                    <Button variant="outline" asChild>
                                        <Link
                                            href={clientRoutes.create({
                                                query: { for_quote: 1 },
                                            })}
                                        >
                                            <UserPlus />
                                            Agregar cliente
                                        </Link>
                                    </Button>
                                </div>
                            ) : (
                                <div className="grid gap-2">
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="client_id">
                                            Cliente
                                        </Label>
                                        <Link
                                            href={clientRoutes.create({
                                                query: { for_quote: 1 },
                                            })}
                                            className="flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                                        >
                                            <UserPlus className="size-4" />
                                            Nuevo cliente
                                        </Link>
                                    </div>
                                    <select
                                        id="client_id"
                                        value={data.client_id}
                                        onChange={(e) =>
                                            setData('client_id', e.target.value)
                                        }
                                        className="h-10 rounded-md border border-input bg-background px-3 text-sm shadow-xs focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                                    >
                                        <option value="">
                                            Elige un cliente...
                                        </option>
                                        {clients.map((c) => (
                                            <option key={c.id} value={c.id}>
                                                {c.name}
                                                {c.phone ? ` · ${c.phone}` : ''}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError message={errors.client_id} />
                                </div>
                            )}

                            <div className="grid gap-2">
                                <Label htmlFor="valid_until">
                                    Válida hasta
                                </Label>
                                <div className="flex flex-wrap gap-2">
                                    <Input
                                        id="valid_until"
                                        type="date"
                                        value={data.valid_until}
                                        onChange={(e) =>
                                            setData(
                                                'valid_until',
                                                e.target.value,
                                            )
                                        }
                                        className="w-auto"
                                    />
                                    {[8, 15, 30].map((days) => (
                                        <Button
                                            key={days}
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            className="h-9"
                                            onClick={() =>
                                                setData(
                                                    'valid_until',
                                                    daysFromToday(days),
                                                )
                                            }
                                        >
                                            {days} días
                                        </Button>
                                    ))}
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    Pasada esta fecha sin respuesta, la
                                    cotización queda vencida.
                                </p>
                                <InputError message={errors.valid_until} />
                            </div>
                        </section>

                        <section className="space-y-4 rounded-2xl border bg-card p-6 shadow-sm">
                            <h2 className="text-lg font-semibold">Ítems</h2>
                            <InputError message={errors.items} />

                            <div className="hidden grid-cols-[1fr_5rem_8rem_5rem_7rem_2.5rem] gap-2 text-xs font-medium text-muted-foreground md:grid">
                                <span>Descripción</span>
                                <span>Cantidad</span>
                                <span>Precio unitario</span>
                                <span>IVA %</span>
                                <span className="text-right">Subtotal</span>
                                <span />
                            </div>

                            <ul className="space-y-3">
                                {data.items.map((item, index) => (
                                    <li
                                        key={index}
                                        className="grid grid-cols-2 gap-2 rounded-xl border p-3 md:grid-cols-[1fr_5rem_8rem_5rem_7rem_2.5rem] md:items-start md:border-0 md:p-0"
                                    >
                                        <div className="col-span-2 grid gap-1 md:col-span-1">
                                            <Input
                                                aria-label="Descripción"
                                                placeholder="Producto o servicio"
                                                value={item.description}
                                                onChange={(e) =>
                                                    setItem(
                                                        index,
                                                        'description',
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                            <InputError
                                                message={
                                                    allErrors[
                                                        `items.${index}.description`
                                                    ]
                                                }
                                            />
                                        </div>
                                        {(
                                            [
                                                ['quantity', 'Cantidad'],
                                                [
                                                    'unit_price',
                                                    'Precio unitario',
                                                ],
                                                ['tax_rate', 'IVA %'],
                                            ] as const
                                        ).map(([key, label]) => (
                                            <div
                                                key={key}
                                                className="grid gap-1"
                                            >
                                                <Input
                                                    type="number"
                                                    step="any"
                                                    min="0"
                                                    inputMode="decimal"
                                                    aria-label={label}
                                                    placeholder={label}
                                                    value={item[key]}
                                                    onChange={(e) =>
                                                        setItem(
                                                            index,
                                                            key,
                                                            e.target.value,
                                                        )
                                                    }
                                                />
                                                <InputError
                                                    message={
                                                        allErrors[
                                                            `items.${index}.${key}`
                                                        ]
                                                    }
                                                />
                                            </div>
                                        ))}
                                        <p className="flex h-9 items-center justify-end font-semibold">
                                            {money.format(lineTotal(item))}
                                        </p>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="justify-self-end text-muted-foreground hover:text-destructive"
                                            disabled={data.items.length === 1}
                                            aria-label="Quitar ítem"
                                            onClick={() =>
                                                setData(
                                                    'items',
                                                    data.items.filter(
                                                        (_, i) => i !== index,
                                                    ),
                                                )
                                            }
                                        >
                                            <Trash2 />
                                        </Button>
                                    </li>
                                ))}
                            </ul>

                            <Button
                                type="button"
                                variant="outline"
                                className="w-full border-dashed"
                                onClick={() =>
                                    setData('items', [
                                        ...data.items,
                                        { ...emptyItem },
                                    ])
                                }
                            >
                                <Plus />
                                Agregar ítem
                            </Button>
                        </section>
                    </div>

                    <aside className="space-y-4 rounded-2xl border bg-card p-6 shadow-sm lg:sticky lg:top-6">
                        <h2 className="text-lg font-semibold">Resumen</h2>
                        <dl className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <dt className="text-muted-foreground">
                                    Subtotal
                                </dt>
                                <dd>{money.format(subtotal)}</dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-muted-foreground">
                                    Impuestos
                                </dt>
                                <dd>{money.format(total - subtotal)}</dd>
                            </div>
                            <div className="flex items-baseline justify-between border-t pt-3">
                                <dt className="font-semibold">Total</dt>
                                <dd className="text-2xl font-extrabold tracking-tight">
                                    {money.format(total)}
                                </dd>
                            </div>
                        </dl>
                        <Button
                            type="submit"
                            size="lg"
                            disabled={processing}
                            className="bg-brand w-full text-white shadow-md shadow-violet-500/25 hover:opacity-90"
                        >
                            {quote ? 'Guardar cambios' : 'Crear cotización'}
                        </Button>
                        <Button variant="ghost" className="w-full" asChild>
                            <Link
                                href={
                                    quote
                                        ? quoteRoutes.show(quote.id)
                                        : quoteRoutes.index()
                                }
                            >
                                Cancelar
                            </Link>
                        </Button>
                        <p className="text-center text-xs text-muted-foreground">
                            Después de guardar podrás enviarla por WhatsApp.
                        </p>
                    </aside>
                </div>
            </form>
        </>
    );
}

QuoteForm.layout = {
    breadcrumbs: [{ title: 'Cotizaciones', href: quoteRoutes.index() }],
};
