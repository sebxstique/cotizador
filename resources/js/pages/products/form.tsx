import { Head, Link, useForm } from '@inertiajs/react';
import { Info } from 'lucide-react';
import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { taxOptions } from '@/lib/quote';
import productRoutes from '@/routes/products';

type Product = {
    id: number;
    name: string;
    unit_price: string;
    tax_type: string;
    tax_rate: string;
};

export default function ProductForm({
    product,
    chargesVat,
}: {
    product: Product | null;
    chargesVat: boolean;
}) {
    const { data, setData, post, put, processing, errors } = useForm({
        name: product?.name ?? '',
        unit_price: product ? String(Number(product.unit_price)) : '',
        tax_type: product?.tax_type ?? (chargesVat ? 'iva' : 'none'),
        tax_rate: product
            ? String(Number(product.tax_rate))
            : chargesVat
              ? '19'
              : '0',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();

        if (product) {
            put(productRoutes.update.url(product.id));
        } else {
            post(productRoutes.store.url());
        }
    };

    const title = product ? 'Editar producto' : 'Nuevo producto';

    return (
        <>
            <Head title={title} />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title={title}
                    description="Precio sin impuestos; el impuesto se suma al cotizar."
                />

                <form
                    onSubmit={submit}
                    className="max-w-2xl space-y-5 rounded-2xl border bg-card p-6 shadow-sm"
                >
                    <div className="grid gap-2">
                        <Label htmlFor="name">Nombre</Label>
                        <Input
                            id="name"
                            value={data.name}
                            autoFocus
                            placeholder="Ej.: Diseño de logo, Cemento gris 50 kg"
                            onChange={(e) => setData('name', e.target.value)}
                        />
                        <InputError message={errors.name} />
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                        <div className="grid gap-2">
                            <Label htmlFor="unit_price">Precio unitario</Label>
                            <Input
                                id="unit_price"
                                type="number"
                                step="any"
                                min="0"
                                inputMode="decimal"
                                value={data.unit_price}
                                onChange={(e) =>
                                    setData('unit_price', e.target.value)
                                }
                            />
                            <InputError message={errors.unit_price} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="tax">Impuesto</Label>
                            <select
                                id="tax"
                                disabled={!chargesVat}
                                value={
                                    chargesVat
                                        ? `${data.tax_type}:${Number(data.tax_rate)}`
                                        : 'none:0'
                                }
                                onChange={(e) => {
                                    const [type, rate] =
                                        e.target.value.split(':');
                                    setData((previous) => ({
                                        ...previous,
                                        tax_type: type,
                                        tax_rate: rate,
                                    }));
                                }}
                                className="h-9 rounded-md border border-input bg-background px-3 text-sm shadow-xs disabled:opacity-60"
                            >
                                {chargesVat ? (
                                    taxOptions.map((o) => (
                                        <option key={o.value} value={o.value}>
                                            {o.label}
                                        </option>
                                    ))
                                ) : (
                                    <option value="none:0">Sin impuesto</option>
                                )}
                            </select>
                            {!chargesVat && (
                                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                    <Info className="size-3.5" />
                                    Tu negocio no es responsable de IVA.
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="flex gap-2 pt-2">
                        <Button
                            type="submit"
                            disabled={processing}
                            className="bg-brand text-white hover:opacity-90"
                        >
                            {product
                                ? 'Guardar cambios'
                                : 'Agregar al catálogo'}
                        </Button>
                        <Button variant="outline" asChild>
                            <Link href={productRoutes.index()}>Cancelar</Link>
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}

ProductForm.layout = {
    breadcrumbs: [{ title: 'Catálogo', href: productRoutes.index() }],
};
