import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { QuoteStatusBadge } from '@/components/quote-status-badge';
import { quoteTotal } from '@/lib/quote';
import quoteRoutes from '@/routes/quotes';

type Quote = {
    id: number;
    number: number;
    status: string;
    status_label: string;
    is_final: boolean;
    client: string;
    client_id: number;
    valid_until: string | null;
    items: Record<keyof typeof emptyItem, string | number>[];
    total: number;
};

type Props = {
    clients: { id: number; name: string }[];
    quotes: Quote[];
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
    const { data, setData, post, put, processing, errors, reset, clearErrors } =
        useForm({
            client_id: '',
            valid_until: '',
            items: [{ ...emptyItem }],
        });
    const allErrors = errors as Record<string, string>;
    const [editing, setEditing] = useState<Quote | null>(null);
    const [deleting, setDeleting] = useState<Quote | null>(null);

    const startEdit = (quote: Quote) => {
        setEditing(quote);
        clearErrors();
        setData({
            client_id: String(quote.client_id),
            valid_until: quote.valid_until ?? '',
            // Los decimales llegan como texto, ej. "2.00"
            items: quote.items.map((item) => ({
                description: String(item.description),
                quantity: String(Number(item.quantity)),
                unit_price: String(Number(item.unit_price)),
                tax_rate: String(Number(item.tax_rate)),
            })),
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const cancelEdit = () => {
        setEditing(null);
        clearErrors();
        reset();
    };

    const confirmDelete = () => {
        if (!deleting) {
            return;
        }

        router.delete(quoteRoutes.destroy.url(deleting.id), {
            preserveScroll: true,
            onSuccess: () => {
                if (editing?.id === deleting.id) {
                    cancelEdit();
                }
            },
            onFinish: () => setDeleting(null),
        });
    };

    const total = quoteTotal(data.items);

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

        if (editing) {
            put(quoteRoutes.update.url(editing.id), { onSuccess: cancelEdit });
        } else {
            post(quoteRoutes.store.url(), { onSuccess: () => reset() });
        }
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
                        <div className="flex gap-2">
                            {editing && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={cancelEdit}
                                >
                                    Cancelar
                                </Button>
                            )}
                            <Button type="submit" disabled={processing}>
                                {editing
                                    ? `Actualizar cotización No. ${editing.number}`
                                    : 'Guardar cotización'}
                            </Button>
                        </div>
                    </div>
                </form>

                <table className="w-full text-left text-sm">
                    <thead>
                        <tr className="border-b">
                            <th className="py-2">No.</th>
                            <th>Cliente</th>
                            <th>Total</th>
                            <th>Estado</th>
                            <th>PDF</th>
                            <th />
                        </tr>
                    </thead>
                    <tbody>
                        {quotes.map((q) => (
                            <tr key={q.id} className="border-b">
                                <td className="py-2">{q.number}</td>
                                <td>{q.client}</td>
                                <td>{money.format(q.total)}</td>
                                <td>
                                    <QuoteStatusBadge
                                        status={q.status}
                                        label={q.status_label}
                                    />
                                    {/* Respaldo si el cliente respondió por otro medio */}
                                    {!q.is_final && q.status !== 'draft' && (
                                        <select
                                            aria-label="Marcar respuesta"
                                            value=""
                                            onChange={(e) =>
                                                router.patch(
                                                    quoteRoutes.status.url(
                                                        q.id,
                                                    ),
                                                    { status: e.target.value },
                                                    { preserveScroll: true },
                                                )
                                            }
                                            className="ml-2 h-7 rounded-md border bg-background px-1 text-xs text-muted-foreground"
                                        >
                                            <option value="" disabled>
                                                Marcar...
                                            </option>
                                            <option value="accepted">
                                                Aceptada
                                            </option>
                                            <option value="rejected">
                                                Rechazada
                                            </option>
                                        </select>
                                    )}
                                </td>
                                <td>
                                    <a
                                        href={quoteRoutes.pdf.url(q.id)}
                                        className="underline"
                                    >
                                        Descargar
                                    </a>
                                    {/* Pasa por el servidor para marcarla como enviada */}
                                    <a
                                        href={quoteRoutes.whatsapp.url(q.id)}
                                        target="_blank"
                                        rel="noreferrer"
                                        onClick={() =>
                                            setTimeout(
                                                () =>
                                                    router.reload({
                                                        only: ['quotes'],
                                                    }),
                                                1000,
                                            )
                                        }
                                        className="ml-4 underline"
                                    >
                                        WhatsApp
                                    </a>
                                </td>
                                <td className="text-right">
                                    {!q.is_final && (
                                        <Button
                                            variant="link"
                                            size="sm"
                                            onClick={() => startEdit(q)}
                                        >
                                            Editar
                                        </Button>
                                    )}
                                    <Button
                                        variant="link"
                                        size="sm"
                                        className="text-destructive"
                                        onClick={() => setDeleting(q)}
                                    >
                                        Eliminar
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <Dialog
                open={deleting !== null}
                onOpenChange={(open) => !open && setDeleting(null)}
            >
                <DialogContent>
                    <DialogTitle>
                        ¿Eliminar la cotización No. {deleting?.number}?
                    </DialogTitle>
                    <DialogDescription>
                        Se eliminarán también sus ítems. Esta acción no se puede
                        deshacer.
                    </DialogDescription>
                    <DialogFooter className="gap-2">
                        <DialogClose asChild>
                            <Button variant="secondary">Cancelar</Button>
                        </DialogClose>
                        <Button variant="destructive" onClick={confirmDelete}>
                            Eliminar
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

Index.layout = {
    breadcrumbs: [{ title: 'Cotizaciones', href: '/quotes' }],
};
