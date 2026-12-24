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
import clientRoutes from '@/routes/clients';

type Client = {
    id: number;
    name: string;
    phone: string | null;
    email: string | null;
};

const fields = [
    { key: 'name', label: 'Nombre' },
    { key: 'phone', label: 'Teléfono' },
    { key: 'email', label: 'Correo' },
] as const;

export default function Index({ clients }: { clients: Client[] }) {
    const { data, setData, post, put, processing, errors, reset, clearErrors } =
        useForm({
            name: '',
            phone: '',
            email: '',
        });
    const [editing, setEditing] = useState<Client | null>(null);
    const [deleting, setDeleting] = useState<Client | null>(null);

    const startEdit = (client: Client) => {
        setEditing(client);
        clearErrors();
        setData({
            name: client.name,
            phone: client.phone ?? '',
            email: client.email ?? '',
        });
    };

    const cancelEdit = () => {
        setEditing(null);
        clearErrors();
        reset();
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();

        if (editing) {
            put(clientRoutes.update.url(editing.id), { onSuccess: cancelEdit });
        } else {
            post(clientRoutes.store.url(), { onSuccess: () => reset() });
        }
    };

    const confirmDelete = () => {
        if (!deleting) {
            return;
        }

        router.delete(clientRoutes.destroy.url(deleting.id), {
            preserveScroll: true,
            // Si se borró el cliente en edición, vuelve al modo crear
            onSuccess: (page) => {
                const remaining = page.props.clients as Client[];

                if (editing && !remaining.some((c) => c.id === editing.id)) {
                    cancelEdit();
                }
            },
            onFinish: () => setDeleting(null),
        });
    };

    return (
        <>
            <Head title="Clientes" />

            <div className="flex flex-col gap-6 p-4">
                <form
                    onSubmit={submit}
                    className="grid gap-4 md:grid-cols-4 md:items-start"
                >
                    {fields.map(({ key, label }) => (
                        <div key={key} className="grid gap-2">
                            <Label htmlFor={key}>{label}</Label>
                            <Input
                                id={key}
                                value={data[key]}
                                onChange={(e) => setData(key, e.target.value)}
                            />
                            <InputError message={errors[key]} />
                        </div>
                    ))}
                    <div className="flex gap-2 md:mt-6">
                        <Button type="submit" disabled={processing}>
                            {editing ? 'Actualizar' : 'Guardar'}
                        </Button>
                        {editing && (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={cancelEdit}
                            >
                                Cancelar
                            </Button>
                        )}
                    </div>
                </form>

                <table className="w-full text-left text-sm">
                    <thead>
                        <tr className="border-b">
                            {fields.map(({ key, label }) => (
                                <th key={key} className="py-2">
                                    {label}
                                </th>
                            ))}
                            <th />
                        </tr>
                    </thead>
                    <tbody>
                        {clients.map((client) => (
                            <tr key={client.id} className="border-b">
                                <td className="py-2">{client.name}</td>
                                <td>{client.phone ?? '-'}</td>
                                <td>{client.email ?? '-'}</td>
                                <td className="text-right">
                                    <Button
                                        variant="link"
                                        size="sm"
                                        onClick={() => startEdit(client)}
                                    >
                                        Editar
                                    </Button>
                                    <Button
                                        variant="link"
                                        size="sm"
                                        className="text-destructive"
                                        onClick={() => setDeleting(client)}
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
                    <DialogTitle>¿Eliminar a {deleting?.name}?</DialogTitle>
                    <DialogDescription>
                        Esta acción no se puede deshacer. Si el cliente tiene
                        cotizaciones no se eliminará.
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
    breadcrumbs: [{ title: 'Clientes', href: '/clients' }],
};
