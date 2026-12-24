import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { edit, update } from '@/routes/business';

type Business = {
    name: string;
    tax_id: string | null;
    phone: string | null;
    address: string | null;
};

const fields = [
    { key: 'name', label: 'Nombre del negocio' },
    { key: 'tax_id', label: 'NIT' },
    { key: 'phone', label: 'Teléfono' },
    { key: 'address', label: 'Dirección' },
] as const;

export default function BusinessSettings({
    business,
    logo,
}: {
    business: Business | null;
    logo: string | null;
}) {
    const { data, setData, post, processing, errors, progress } = useForm<{
        _method: 'put';
        name: string;
        tax_id: string;
        phone: string;
        address: string;
        logo: File | null;
    }>({
        // PHP no lee archivos en PUT: se envía POST y Laravel lo trata como PUT
        _method: 'put',
        name: business?.name ?? '',
        tax_id: business?.tax_id ?? '',
        phone: business?.phone ?? '',
        address: business?.address ?? '',
        logo: null,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post(update.url(), { preserveScroll: true });
    };

    return (
        <>
            <Head title="Datos del negocio" />

            <h1 className="sr-only">Datos del negocio</h1>

            <div className="space-y-6">
                <Heading
                    variant="small"
                    title="Negocio"
                    description="Estos datos aparecen en el encabezado de tus cotizaciones"
                />

                <form onSubmit={submit} className="space-y-6">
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

                    <div className="grid gap-2">
                        <Label htmlFor="logo">
                            Logo (PNG o JPG, máx. 1 MB)
                        </Label>
                        {logo && (
                            <img
                                src={logo}
                                alt="Logo actual"
                                className="h-16 w-fit rounded border object-contain p-1"
                            />
                        )}
                        <Input
                            id="logo"
                            type="file"
                            accept="image/png,image/jpeg"
                            onChange={(e) =>
                                setData('logo', e.target.files?.[0] ?? null)
                            }
                        />
                        {progress && (
                            <progress value={progress.percentage} max="100" />
                        )}
                        <InputError message={errors.logo} />
                    </div>

                    <Button disabled={processing}>Guardar</Button>
                </form>
            </div>
        </>
    );
}

BusinessSettings.layout = {
    breadcrumbs: [{ title: 'Negocio', href: edit() }],
};
