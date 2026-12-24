import { Head, Link, router } from '@inertiajs/react';
import { Mail, Pencil, Phone, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '@/components/empty-state';
import {
    ClientsIllustration,
    NoResultsIllustration,
} from '@/components/illustrations';
import { PageHeader } from '@/components/page-header';
import { Pagination } from '@/components/pagination';
import type { Paginated } from '@/components/pagination';
import { SearchInput } from '@/components/search-input';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
} from '@/components/ui/dialog';
import { useInitials } from '@/hooks/use-initials';
import clientRoutes from '@/routes/clients';

type Client = {
    id: number;
    name: string;
    phone: string | null;
    email: string | null;
    quotes_count: number;
};

export default function Index({
    clients,
    search,
}: {
    clients: Paginated<Client>;
    search: string;
}) {
    const [deleting, setDeleting] = useState<Client | null>(null);
    const getInitials = useInitials();

    const confirmDelete = () => {
        if (!deleting) {
            return;
        }

        router.delete(clientRoutes.destroy.url(deleting.id), {
            preserveScroll: true,
            onFinish: () => setDeleting(null),
        });
    };

    const newClientButton = (
        <Button
            className="bg-brand text-white shadow-md shadow-violet-500/25 hover:opacity-90"
            asChild
        >
            <Link href={clientRoutes.create()}>
                <Plus />
                Nuevo cliente
            </Link>
        </Button>
    );

    return (
        <>
            <Head title="Clientes" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title="Clientes"
                    description="Las personas y empresas a las que les cotizas."
                    actions={newClientButton}
                />

                {clients.total === 0 && !search ? (
                    <EmptyState
                        illustration={<ClientsIllustration />}
                        title="Agrega tu primer cliente"
                        text="Guarda su celular para enviarle cotizaciones por WhatsApp con un clic."
                        action={newClientButton}
                    />
                ) : (
                    <section className="space-y-4 rounded-2xl border bg-card p-4 shadow-sm sm:p-6">
                        <SearchInput
                            value={search}
                            placeholder="Buscar por nombre, teléfono o correo"
                        />

                        {clients.data.length === 0 ? (
                            <EmptyState
                                illustration={<NoResultsIllustration />}
                                title="Sin resultados"
                                text={`No encontramos clientes que coincidan con "${search}".`}
                            />
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b text-left text-muted-foreground">
                                            <th className="py-3 font-medium">
                                                Cliente
                                            </th>
                                            <th className="py-3 font-medium">
                                                Contacto
                                            </th>
                                            <th className="py-3 text-center font-medium">
                                                Cotizaciones
                                            </th>
                                            <th className="py-3">
                                                <span className="sr-only">
                                                    Acciones
                                                </span>
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {clients.data.map((client) => (
                                            <tr
                                                key={client.id}
                                                className="transition hover:bg-muted/40"
                                            >
                                                <td className="py-3 pr-4">
                                                    <Link
                                                        href={clientRoutes.edit(
                                                            client.id,
                                                        )}
                                                        className="flex items-center gap-3"
                                                    >
                                                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-bold text-primary">
                                                            {getInitials(
                                                                client.name,
                                                            )}
                                                        </span>
                                                        <span className="font-medium">
                                                            {client.name}
                                                        </span>
                                                    </Link>
                                                </td>
                                                <td className="py-3 pr-4 text-muted-foreground">
                                                    {client.phone && (
                                                        <span className="flex items-center gap-1.5">
                                                            <Phone className="size-3.5" />
                                                            {client.phone}
                                                        </span>
                                                    )}
                                                    {client.email && (
                                                        <span className="flex items-center gap-1.5">
                                                            <Mail className="size-3.5" />
                                                            {client.email}
                                                        </span>
                                                    )}
                                                    {!client.phone &&
                                                        !client.email &&
                                                        '—'}
                                                </td>
                                                <td className="py-3 text-center">
                                                    <span className="inline-flex min-w-8 justify-center rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold text-secondary-foreground">
                                                        {client.quotes_count}
                                                    </span>
                                                </td>
                                                <td className="py-3">
                                                    <div className="flex justify-end gap-1">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            asChild
                                                        >
                                                            <Link
                                                                href={clientRoutes.edit(
                                                                    client.id,
                                                                )}
                                                                aria-label={`Editar ${client.name}`}
                                                            >
                                                                <Pencil />
                                                            </Link>
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="text-destructive hover:text-destructive"
                                                            aria-label={`Eliminar ${client.name}`}
                                                            onClick={() =>
                                                                setDeleting(
                                                                    client,
                                                                )
                                                            }
                                                        >
                                                            <Trash2 />
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        <Pagination page={clients} noun="clientes" />
                    </section>
                )}
            </div>

            <Dialog
                open={deleting !== null}
                onOpenChange={(open) => !open && setDeleting(null)}
            >
                <DialogContent>
                    <DialogTitle>¿Eliminar a {deleting?.name}?</DialogTitle>
                    <DialogDescription>
                        {deleting && deleting.quotes_count > 0
                            ? 'Este cliente tiene cotizaciones, así que no se puede eliminar.'
                            : 'Esta acción no se puede deshacer.'}
                    </DialogDescription>
                    <DialogFooter className="gap-2">
                        <DialogClose asChild>
                            <Button variant="secondary">Cancelar</Button>
                        </DialogClose>
                        <Button
                            variant="destructive"
                            onClick={confirmDelete}
                            disabled={!!deleting && deleting.quotes_count > 0}
                        >
                            Eliminar
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

Index.layout = {
    breadcrumbs: [{ title: 'Clientes', href: clientRoutes.index() }],
};
