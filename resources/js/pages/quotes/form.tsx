import { Head, Link, useForm } from '@inertiajs/react';
import {
    AlertTriangle,
    ChevronDown,
    Info,
    Plus,
    Trash2,
    UserPlus,
} from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import { PageHeader } from '@/components/page-header';
import { ProductAutocomplete } from '@/components/product-autocomplete';
import type { CatalogProduct } from '@/components/product-autocomplete';
import { QuoteBreakdown } from '@/components/quote-breakdown';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { lineTotal, quoteBreakdown, taxOptions } from '@/lib/quote';
import { cn } from '@/lib/utils';
import clientRoutes from '@/routes/clients';
import quoteRoutes from '@/routes/quotes';

type Item = {
    description: string;
    quantity: string;
    unit_price: string;
    discount_rate: string;
    tax_type: string;
    tax_rate: string;
};

type Preset = { label: string; rate: number; base_uvt?: number };

type Props = {
    quote: {
        id: number;
        number: number;
        status: string;
        client_id: number;
        valid_until: string | null;
        items: Record<keyof Item, string | number>[];
        withholding_income_rate: string;
        withholding_vat_rate: string;
        withholding_ica_rate: string;
        terms: string | null;
    } | null;
    clients: { id: number; name: string; phone: string | null }[];
    selectedClient: number | null;
    defaultTerms?: string | null;
    chargesVat: boolean;
    withholdingPresets: { income: Preset[]; vat: Preset[] };
    uvt: { year: number; value: number };
    products: CatalogProduct[];
};

const selectClass =
    'h-9 rounded-md border border-input bg-background px-2 text-sm shadow-xs focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none disabled:opacity-60';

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

// Los decimales llegan como texto, ej. "19.00"
const clean = (value: string | number) => String(Number(value));

export default function QuoteForm({
    quote,
    clients,
    selectedClient,
    defaultTerms,
    chargesVat,
    withholdingPresets,
    uvt,
    products,
}: Props) {
    // Un no responsable de IVA no cobra impuestos
    const emptyItem: Item = {
        description: '',
        quantity: '1',
        unit_price: '',
        discount_rate: '0',
        tax_type: chargesVat ? 'iva' : 'none',
        tax_rate: chargesVat ? '19' : '0',
    };

    const hasWithholdings =
        !!quote &&
        Number(quote.withholding_income_rate) +
            Number(quote.withholding_vat_rate) +
            Number(quote.withholding_ica_rate) >
            0;
    const [showWithholdings, setShowWithholdings] = useState(hasWithholdings);

    const { data, setData, transform, post, put, processing, errors } = useForm(
        {
            client_id: String(quote?.client_id ?? selectedClient ?? ''),
            valid_until: quote?.valid_until ?? daysFromToday(15),
            items: quote
                ? quote.items.map((item) => ({
                      description: String(item.description),
                      quantity: clean(item.quantity),
                      unit_price: clean(item.unit_price),
                      discount_rate: clean(item.discount_rate ?? 0),
                      tax_type: String(item.tax_type),
                      tax_rate: clean(item.tax_rate),
                  }))
                : [{ ...emptyItem }],
            withholding_income_rate: clean(quote?.withholding_income_rate ?? 0),
            withholding_vat_rate: clean(quote?.withholding_vat_rate ?? 0),
            // La ReteICA se escribe en por mil, como la publican los municipios
            withholding_ica_per_mil: clean(
                Number(quote?.withholding_ica_rate ?? 0) * 10,
            ),
            terms: quote ? (quote.terms ?? '') : (defaultTerms ?? ''),
        },
    );
    const allErrors = errors as Record<string, string>;

    const breakdown = quoteBreakdown(data.items, {
        income: data.withholding_income_rate || 0,
        vat: data.withholding_vat_rate || 0,
        ica: Number(data.withholding_ica_per_mil || 0) / 10,
    });

    const setItem = (index: number, changes: Partial<Item>) =>
        setData(
            'items',
            data.items.map((item, i) =>
                i === index ? { ...item, ...changes } : item,
            ),
        );

    const submit = (e: FormEvent) => {
        e.preventDefault();
        transform(({ withholding_ica_per_mil, ...rest }) => ({
            ...rest,
            withholding_ica_rate: Number(withholding_ica_per_mil || 0) / 10,
        }));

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
                                        className={cn(selectClass, 'h-10 px-3')}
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
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <h2 className="text-lg font-semibold">Ítems</h2>
                                {!chargesVat && (
                                    <span className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
                                        <Info className="size-3.5" />
                                        No responsable de IVA: sin impuestos
                                    </span>
                                )}
                            </div>
                            <InputError message={errors.items} />

                            <div className="hidden grid-cols-[1fr_4.5rem_7rem_4.5rem_8.5rem_6.5rem_2.5rem] gap-2 text-xs font-medium text-muted-foreground md:grid">
                                <span>Descripción</span>
                                <span>Cantidad</span>
                                <span>Precio unitario</span>
                                <span>Desc. %</span>
                                <span>Impuesto</span>
                                <span className="text-right">Subtotal</span>
                                <span />
                            </div>

                            <ul className="space-y-3">
                                {data.items.map((item, index) => {
                                    const taxValue = `${item.tax_type}:${Number(item.tax_rate)}`;
                                    // Tarifas antiguas que no están en la lista
                                    const options = taxOptions.some(
                                        (o) => o.value === taxValue,
                                    )
                                        ? taxOptions
                                        : [
                                              ...taxOptions,
                                              {
                                                  value: taxValue,
                                                  label: `IVA ${Number(item.tax_rate)}%`,
                                              },
                                          ];

                                    return (
                                        <li
                                            key={index}
                                            className="grid grid-cols-2 gap-2 rounded-xl border p-3 md:grid-cols-[1fr_4.5rem_7rem_4.5rem_8.5rem_6.5rem_2.5rem] md:items-start md:border-0 md:p-0"
                                        >
                                            <div className="col-span-2 grid gap-1 md:col-span-1">
                                                <ProductAutocomplete
                                                    value={item.description}
                                                    products={products}
                                                    onChange={(value) =>
                                                        setItem(index, {
                                                            description: value,
                                                        })
                                                    }
                                                    onSelect={(product) =>
                                                        setItem(index, {
                                                            description:
                                                                product.name,
                                                            unit_price: clean(
                                                                product.unit_price,
                                                            ),
                                                            tax_type:
                                                                product.tax_type,
                                                            tax_rate: clean(
                                                                product.tax_rate,
                                                            ),
                                                        })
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
                                                    [
                                                        'discount_rate',
                                                        'Desc. %',
                                                    ],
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
                                                            setItem(index, {
                                                                [key]: e.target
                                                                    .value,
                                                            })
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
                                            <select
                                                aria-label="Impuesto"
                                                value={
                                                    chargesVat
                                                        ? taxValue
                                                        : 'none:0'
                                                }
                                                disabled={!chargesVat}
                                                onChange={(e) => {
                                                    const [type, rate] =
                                                        e.target.value.split(
                                                            ':',
                                                        );
                                                    setItem(index, {
                                                        tax_type: type,
                                                        tax_rate: rate,
                                                    });
                                                }}
                                                className={cn(
                                                    selectClass,
                                                    'col-span-2 md:col-span-1',
                                                )}
                                            >
                                                {chargesVat ? (
                                                    options.map((o) => (
                                                        <option
                                                            key={o.value}
                                                            value={o.value}
                                                        >
                                                            {o.label}
                                                        </option>
                                                    ))
                                                ) : (
                                                    <option value="none:0">
                                                        Sin impuesto
                                                    </option>
                                                )}
                                            </select>
                                            <p className="flex h-9 items-center justify-end font-semibold">
                                                {money.format(lineTotal(item))}
                                            </p>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                className="justify-self-end text-muted-foreground hover:text-destructive"
                                                disabled={
                                                    data.items.length === 1
                                                }
                                                aria-label="Quitar ítem"
                                                onClick={() =>
                                                    setData(
                                                        'items',
                                                        data.items.filter(
                                                            (_, i) =>
                                                                i !== index,
                                                        ),
                                                    )
                                                }
                                            >
                                                <Trash2 />
                                            </Button>
                                        </li>
                                    );
                                })}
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

                        <section className="space-y-3 rounded-2xl border bg-card p-6 shadow-sm">
                            <div>
                                <h2 className="text-lg font-semibold">
                                    Condiciones comerciales
                                </h2>
                                <p className="text-sm text-muted-foreground">
                                    Forma de pago, tiempo de entrega, garantía…
                                    Aparecen en la cotización y el PDF.
                                </p>
                            </div>
                            <textarea
                                id="terms"
                                rows={4}
                                value={data.terms}
                                onChange={(e) =>
                                    setData('terms', e.target.value)
                                }
                                placeholder="Ej.: 50 % de anticipo y 50 % contra entrega. Entrega en 8 días hábiles."
                                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                            />
                            <InputError message={errors.terms} />
                        </section>

                        <section className="rounded-2xl border bg-card shadow-sm">
                            <button
                                type="button"
                                onClick={() =>
                                    setShowWithholdings(!showWithholdings)
                                }
                                aria-expanded={showWithholdings}
                                className="flex w-full items-center justify-between gap-4 p-6 text-left"
                            >
                                <span>
                                    <span className="block text-lg font-semibold">
                                        Retenciones
                                    </span>
                                    <span className="text-sm text-muted-foreground">
                                        Solo si tu cliente es agente de
                                        retención (empresas, entidades).
                                    </span>
                                </span>
                                <ChevronDown
                                    className={cn(
                                        'size-5 shrink-0 text-muted-foreground transition',
                                        showWithholdings && 'rotate-180',
                                    )}
                                />
                            </button>

                            {showWithholdings && (
                                <div className="space-y-5 border-t p-6">
                                    <WithholdingField
                                        id="withholding_income_rate"
                                        label="Retención en la fuente (%)"
                                        hint="Se calcula sobre el subtotal antes de impuestos."
                                        value={data.withholding_income_rate}
                                        onChange={(value) =>
                                            setData(
                                                'withholding_income_rate',
                                                value,
                                            )
                                        }
                                        presets={withholdingPresets.income.map(
                                            (p) => ({
                                                label: `${p.label} ${p.rate}%`,
                                                value: String(p.rate),
                                                title: p.base_uvt
                                                    ? `Aplica desde ${p.base_uvt} UVT (${money.format(p.base_uvt * uvt.value)})`
                                                    : undefined,
                                            }),
                                        )}
                                        error={errors.withholding_income_rate}
                                    />
                                    <WithholdingField
                                        id="withholding_vat_rate"
                                        label="ReteIVA (% del IVA)"
                                        hint="Se calcula sobre el valor del IVA."
                                        value={data.withholding_vat_rate}
                                        onChange={(value) =>
                                            setData(
                                                'withholding_vat_rate',
                                                value,
                                            )
                                        }
                                        presets={withholdingPresets.vat.map(
                                            (p) => ({
                                                label: `${p.rate}%`,
                                                value: String(p.rate),
                                            }),
                                        )}
                                        error={errors.withholding_vat_rate}
                                    />
                                    <WithholdingField
                                        id="withholding_ica_per_mil"
                                        label="ReteICA (por mil)"
                                        hint="La tarifa depende del municipio y la actividad. Ej.: 9,66 por mil."
                                        value={data.withholding_ica_per_mil}
                                        onChange={(value) =>
                                            setData(
                                                'withholding_ica_per_mil',
                                                value,
                                            )
                                        }
                                        error={allErrors.withholding_ica_rate}
                                    />
                                    <p className="flex gap-2 rounded-xl bg-muted/60 p-3 text-xs text-muted-foreground">
                                        <Info className="size-4 shrink-0" />
                                        Valores de referencia con la UVT{' '}
                                        {uvt.year} ({money.format(uvt.value)}).
                                        Las tarifas y bases cambian con la ley;
                                        verifica con tu contador.
                                    </p>
                                </div>
                            )}
                        </section>
                    </div>

                    <aside className="space-y-4 rounded-2xl border bg-card p-6 shadow-sm lg:sticky lg:top-6">
                        <h2 className="text-lg font-semibold">Resumen</h2>
                        <QuoteBreakdown breakdown={breakdown} />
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

function WithholdingField({
    id,
    label,
    hint,
    value,
    onChange,
    presets = [],
    error,
}: {
    id: string;
    label: string;
    hint: string;
    value: string;
    onChange: (value: string) => void;
    presets?: { label: string; value: string; title?: string }[];
    error?: string;
}) {
    return (
        <div className="grid gap-2">
            <Label htmlFor={id}>{label}</Label>
            <div className="flex flex-wrap items-center gap-2">
                <Input
                    id={id}
                    type="number"
                    step="any"
                    min="0"
                    inputMode="decimal"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    className="w-28"
                />
                {presets.map((preset) => (
                    <Button
                        key={preset.label}
                        type="button"
                        variant={value === preset.value ? 'default' : 'outline'}
                        size="sm"
                        title={preset.title}
                        onClick={() => onChange(preset.value)}
                    >
                        {preset.label}
                    </Button>
                ))}
                {value !== '0' && value !== '' && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => onChange('0')}
                    >
                        Quitar
                    </Button>
                )}
            </div>
            <p className="text-xs text-muted-foreground">{hint}</p>
            <InputError message={error} />
        </div>
    );
}

QuoteForm.layout = {
    breadcrumbs: [{ title: 'Cotizaciones', href: quoteRoutes.index() }],
};
