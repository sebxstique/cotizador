import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Props = {
    clients: { id: number; name: string }[];
    quotes: { id: number; client: string; total: number; whatsapp: string }[];
};

const emptyItem = {
    description: '',
    quantity: '1',
    unit_price: '',
    tax_rate: '0',
};

const columns = [
    { key: 'description', label: 'Descripción', type: 'text' },
    { key: 'quantity', label: 'Cantidad', type: 'number' },
    { key: 'unit_price', label: 'Precio unitario', type: 'number' },
    { key: 'tax_rate', label: 'Impuesto %', type: 'number' },
] as const;

const money = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
});

export default function Index({ clients, quotes }: Props) {
    const { data, setData, post, processing, errors, reset } = useForm({
        client_id: '',
        valid_until: '',
        items: [{ ...emptyItem }],
    });
    const allErrors = errors as Record<string, string>;

    const total = data.items.reduce(
        (sum, i) =>
            sum +
            Number(i.quantity) *
                Number(i.unit_price) *
                (1 + Number(i.tax_rate) / 100),
        0,
    );

    const setItem = (
        index: number,
        key: keyof typeof emptyItem,
        value: string,
    ) =>
        setData(
            'items',
            data.items.map((item, i) =>
                i === index ? { ...item, [key]: value } : item,
            ),
        );

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/quotes', { onSuccess: () => reset() });
    };

    return (
        <>
            <Head title="Cotizaciones" />

            <div className="flex flex-col gap-6 p-4">
                <form onSubmit={submit} className="flex flex-col gap-4">
                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="grid gap-2">
                            <Label htmlFor="client_id">Cliente</Label>
                            <select
                                id="client_id"
                                value={data.client_id}
                                onChange={(e) =>
                                    setData('client_id', e.target.value)
                                }
                                className="h-9 rounded-md border bg-background px-3 text-sm"
                            >
                                <option value="">Seleccione...</option>
                                {clients.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name}
                                    </option>
                                ))}
                            </select>
                            <InputError message={errors.client_id} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="valid_until">Válida hasta</Label>
                            <Input
                                id="valid_until"
                                type="date"
                                value={data.valid_until}
                                onChange={(e) =>
                                    setData('valid_until', e.target.value)
                                }
                            />
                            <InputError message={errors.valid_until} />
                        </div>
                    </div>

                    {data.items.map((item, index) => (
                        <div
                            key={index}
                            className="grid gap-2 md:grid-cols-[3fr_1fr_1fr_1fr_auto] md:items-start"
                        >
                            {columns.map(({ key, label, type }) => (
                                <div key={key} className="grid gap-1">
                                    <Input
                                        type={type}
                                        step="any"
                                        aria-label={label}
                                        placeholder={label}
                                        value={item[key]}
                                        onChange={(e) =>
                                            setItem(index, key, e.target.value)
                                        }
                                    />
                                    <InputError
                                        message={
                                            allErrors[`items.${index}.${key}`]
                                        }
                                    />
                                </div>
                            ))}
                            <Button
                                type="button"
                                variant="outline"
                                disabled={data.items.length === 1}
                                onClick={() =>
                                    setData(
                                        'items',
                                        data.items.filter(
                                            (_, i) => i !== index,
                                        ),
                                    )
                                }
                            >
                                Quitar
                            </Button>
                        </div>
                    ))}

                    <div className="flex items-center justify-between">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() =>
                                setData('items', [
                                    ...data.items,
                                    { ...emptyItem },
                                ])
                            }
                        >
                            Agregar ítem
                        </Button>
                        <span className="font-semibold">
                            Total: {money.format(total)}
                        </span>
                        <Button type="submit" disabled={processing}>
                            Guardar cotización
                        </Button>
                    </div>
                </form>

                <table className="w-full text-left text-sm">
                    <thead>
                        <tr className="border-b">
                            <th className="py-2">No.</th>
                            <th>Cliente</th>
                            <th>Total</th>
                            <th>PDF</th>
                        </tr>
                    </thead>
                    <tbody>
                        {quotes.map((q) => (
                            <tr key={q.id} className="border-b">
                                <td className="py-2">{q.id}</td>
                                <td>{q.client}</td>
                                <td>{money.format(q.total)}</td>
                                <td>
                                    <a
                                        href={`/quotes/${q.id}/pdf`}
                                        className="underline"
                                    >
                                        Descargar
                                    </a>
                                    <a
                                        href={q.whatsapp}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="ml-4 underline"
                                    >
                                        WhatsApp
                                    </a>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    );
}

Index.layout = {
    breadcrumbs: [{ title: 'Cotizaciones', href: '/quotes' }],
};
