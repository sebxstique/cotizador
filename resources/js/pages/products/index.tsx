import { Head, Link, router } from '@inertiajs/react';
import { Package, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '@/components/empty-state';
import {
    CatalogIllustration,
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
import productRoutes from '@/routes/products';

type Product = {
    id: number;
    name: string;
    unit_price: string;
    tax_rate: string;
    tax_label: string;
};

const money = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 2,
});

export default function Index({
    products,
    search,
}: {
    products: Paginated<Product>;
    search: string;
}) {
    const [deleting, setDeleting] = useState<Product | null>(null);

    const newProductButton = (
        <Button
            className="bg-brand text-white shadow-md shadow-violet-500/25 hover:opacity-90"
            asChild
        >
            <Link href={productRoutes.create()}>
                <Plus />
                Nuevo producto
            </Link>
        </Button>
    );

    return (
        <>
            <Head title="Catálogo" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title="Catálogo"
                    description="Tus productos y servicios con su precio e impuesto, listos para cotizar."
                    actions={newProductButton}
                />

                {products.total === 0 && !search ? (
                    <EmptyState
                        illustration={<CatalogIllustration />}
                        title="Arma tu catálogo"
                        text="Guarda lo que vendes una sola vez y agrégalo a cualquier cotización escribiendo su nombre."
                        action={newProductButton}
                    />
                ) : (
                    <section className="space-y-4 rounded-2xl border bg-card p-4 shadow-sm sm:p-6">
                        <SearchInput
                            value={search}
                            placeholder="Buscar en el catálogo"
                        />

                        {products.data.length === 0 ? (
                            <EmptyState
                                illustration={<NoResultsIllustration />}
                                title="Sin resultados"
                                text={`No hay productos que coincidan con "${search}".`}
                            />
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b text-left text-muted-foreground">
                                            <th className="py-3 font-medium">
                                                Producto o servicio
                                            </th>
                                            <th className="py-3 text-right font-medium">
                                                Precio
                                            </th>
                                            <th className="py-3 pl-4 font-medium">
                                                Impuesto
                                            </th>
                                            <th className="py-3">
                                                <span className="sr-only">
                                                    Acciones
                                                </span>
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {products.data.map((product) => (
                                            <tr
                                                key={product.id}
                                                className="transition hover:bg-muted/40"
                                            >
                                                <td className="py-3 pr-4">
                                                    <Link
                                                        href={productRoutes.edit(
                                                            product.id,
                                                        )}
                                                        className="flex items-center gap-3 font-medium"
                                                    >
                                                        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                                                            <Package className="size-4" />
                                                        </span>
                                                        {product.name}
                                                    </Link>
                                                </td>
                                                <td className="py-3 text-right font-semibold">
                                                    {money.format(
                                                        Number(
                                                            product.unit_price,
                                                        ),
                                                    )}
                                                </td>
                                                <td className="py-3 pl-4 text-muted-foreground">
                                                    {product.tax_label}
                                                    {Number(product.tax_rate) >
                                                        0 &&
                                                        ` ${Number(product.tax_rate)}%`}
                                                </td>
                                                <td className="py-3">
                                                    <div className="flex justify-end gap-1">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            asChild
                                                        >
                                                            <Link
                                                                href={productRoutes.edit(
                                                                    product.id,
                                                                )}
                                                                aria-label={`Editar ${product.name}`}
                                                            >
                                                                <Pencil />
                                                            </Link>
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="text-destructive hover:text-destructive"
                                                            aria-label={`Eliminar ${product.name}`}
                                                            onClick={() =>
                                                                setDeleting(
                                                                    product,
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

                        <Pagination page={products} noun="productos" />
                    </section>
                )}
            </div>

            <Dialog
                open={deleting !== null}
                onOpenChange={(open) => !open && setDeleting(null)}
            >
                <DialogContent>
                    <DialogTitle>¿Eliminar {deleting?.name}?</DialogTitle>
                    <DialogDescription>
                        Las cotizaciones que ya lo incluyen no cambian.
                    </DialogDescription>
                    <DialogFooter className="gap-2">
                        <DialogClose asChild>
                            <Button variant="secondary">Cancelar</Button>
                        </DialogClose>
                        <Button
                            variant="destructive"
                            onClick={() =>
                                deleting &&
                                router.delete(
                                    productRoutes.destroy.url(deleting.id),
                                    {
                                        preserveScroll: true,
                                        onFinish: () => setDeleting(null),
                                    },
                                )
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

Index.layout = {
    breadcrumbs: [{ title: 'Catálogo', href: productRoutes.index() }],
};
