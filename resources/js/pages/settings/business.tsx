import { Head, useForm } from '@inertiajs/react';
import { CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { DocumentFields } from '@/components/document-fields';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatBytes, shrinkImage } from '@/lib/image';
import { cn } from '@/lib/utils';
import { edit, update } from '@/routes/business';

type Business = {
    name: string;
    document_type: string;
    document_number: string | null;
    tax_regime: string;
    phone: string | null;
    email: string | null;
    address: string | null;
    city: string | null;
    bank_name: string | null;
    bank_account_type: string | null;
    bank_account_number: string | null;
    payment_notes: string | null;
    default_terms: string | null;
};

type Form = {
    _method: 'put';
    name: string;
    document_type: string;
    document_number: string;
    tax_regime: string;
    phone: string;
    email: string;
    address: string;
    city: string;
    bank_name: string;
    bank_account_type: string;
    bank_account_number: string;
    payment_notes: string;
    default_terms: string;
    logo: File | null;
};

type TextField = {
    key: keyof Omit<Form, '_method' | 'logo'>;
    label: string;
    placeholder?: string;
    type?: string;
};

const regimes = [
    {
        value: 'responsible',
        title: 'Responsable de IVA',
        text: 'Cobras IVA en tus ventas y lo declaras ante la DIAN.',
    },
    {
        value: 'not_responsible',
        title: 'No responsable de IVA',
        text: 'No cobras IVA. Común en personas naturales con ingresos bajo el tope de la ley.',
    },
];

const contactFields: TextField[] = [
    {
        key: 'phone',
        label: 'Celular',
        type: 'tel',
        placeholder: '300 123 4567',
    },
    { key: 'email', label: 'Correo', type: 'email' },
    { key: 'address', label: 'Dirección', placeholder: 'Calle 10 # 20-30' },
    { key: 'city', label: 'Ciudad', placeholder: 'Bogotá D.C.' },
];

const paymentFields: TextField[] = [
    { key: 'bank_name', label: 'Banco', placeholder: 'Bancolombia' },
    { key: 'bank_account_number', label: 'Número de cuenta' },
    {
        key: 'payment_notes',
        label: 'Otros medios de pago',
        placeholder: 'Nequi 300 123 4567 · Daviplata',
    },
];

export default function BusinessSettings({
    business,
    logo,
}: {
    business: Business | null;
    logo: string | null;
}) {
    const { data, setData, post, processing, errors, progress } = useForm<Form>(
        {
            // PHP no lee archivos en PUT: se envía POST y Laravel lo trata como PUT
            _method: 'put',
            name: business?.name ?? '',
            document_type: business?.document_type ?? 'nit',
            document_number: business?.document_number ?? '',
            tax_regime: business?.tax_regime ?? 'responsible',
            phone: business?.phone ?? '',
            email: business?.email ?? '',
            address: business?.address ?? '',
            city: business?.city ?? '',
            bank_name: business?.bank_name ?? '',
            bank_account_type: business?.bank_account_type ?? '',
            bank_account_number: business?.bank_account_number ?? '',
            payment_notes: business?.payment_notes ?? '',
            default_terms: business?.default_terms ?? '',
            logo: null,
        },
    );

    const [preview, setPreview] = useState<string | null>(null);
    const [logoInfo, setLogoInfo] = useState<string | null>(null);
    const [logoError, setLogoError] = useState<string | null>(null);

    // Reduce la imagen antes de subirla para no chocar con el límite de PHP
    const chooseLogo = async (file: File | undefined) => {
        setLogoError(null);
        setLogoInfo(null);

        if (!file) {
            return;
        }

        try {
            const small = await shrinkImage(file);
            setData('logo', small);
            setPreview(URL.createObjectURL(small));
            setLogoInfo(
                small === file
                    ? `Listo (${formatBytes(file.size)}). Guarda para aplicarlo.`
                    : `Listo: ${formatBytes(file.size)} → ${formatBytes(small.size)}. Guarda para aplicarlo.`,
            );
        } catch (error) {
            setData('logo', null);
            setPreview(null);
            setLogoError((error as Error).message);
        }
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post(update.url(), { preserveScroll: true });
    };

    const textField = ({ key, label, placeholder, type }: TextField) => (
        <div key={key} className="grid gap-2">
            <Label htmlFor={key}>{label}</Label>
            <Input
                id={key}
                type={type ?? 'text'}
                value={data[key]}
                placeholder={placeholder}
                onChange={(e) => setData(key, e.target.value)}
            />
            <InputError message={errors[key]} />
        </div>
    );

    return (
        <>
            <Head title="Datos del negocio" />

            <h1 className="sr-only">Datos del negocio</h1>

            <form onSubmit={submit} className="space-y-10">
                <Section
                    title="Identificación"
                    description="Aparece en el encabezado de tus cotizaciones y cuentas de cobro."
                >
                    {textField({
                        key: 'name',
                        label: 'Nombre o razón social',
                    })}
                    <DocumentFields
                        type={data.document_type}
                        number={data.document_number}
                        onTypeChange={(value) =>
                            setData('document_type', value)
                        }
                        onNumberChange={(value) =>
                            setData('document_number', value)
                        }
                        errors={errors}
                    />
                </Section>

                <Section
                    title="Régimen de IVA"
                    description="Define si tus cotizaciones pueden incluir IVA."
                >
                    <div className="grid gap-3 sm:grid-cols-2">
                        {regimes.map((regime) => {
                            const selected = data.tax_regime === regime.value;

                            return (
                                <button
                                    key={regime.value}
                                    type="button"
                                    onClick={() =>
                                        setData('tax_regime', regime.value)
                                    }
                                    className={cn(
                                        'relative rounded-xl border p-4 text-left transition',
                                        selected
                                            ? 'border-primary bg-secondary/60 ring-1 ring-primary'
                                            : 'hover:border-primary/40',
                                    )}
                                >
                                    {selected && (
                                        <CheckCircle2 className="absolute top-3 right-3 size-5 text-primary" />
                                    )}
                                    <span className="block font-semibold">
                                        {regime.title}
                                    </span>
                                    <span className="text-sm text-muted-foreground">
                                        {regime.text}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                    <InputError message={errors.tax_regime} />
                    <p className="text-xs text-muted-foreground">
                        Si no estás seguro, revisa tu RUT o consulta con tu
                        contador.
                    </p>
                </Section>

                <Section title="Contacto">
                    <div className="grid gap-4 sm:grid-cols-2">
                        {contactFields.map(textField)}
                    </div>
                </Section>

                <Section
                    title="Datos de pago"
                    description="Se muestran al cliente cuando acepta y en la cuenta de cobro."
                >
                    <div className="grid gap-4 sm:grid-cols-2">
                        {textField(paymentFields[0])}
                        <div className="grid gap-2">
                            <Label htmlFor="bank_account_type">
                                Tipo de cuenta
                            </Label>
                            <select
                                id="bank_account_type"
                                value={data.bank_account_type}
                                onChange={(e) =>
                                    setData('bank_account_type', e.target.value)
                                }
                                className="h-9 rounded-md border border-input bg-background px-3 text-sm shadow-xs"
                            >
                                <option value="">Elige...</option>
                                <option value="savings">Ahorros</option>
                                <option value="checking">Corriente</option>
                            </select>
                            <InputError message={errors.bank_account_type} />
                        </div>
                        {textField(paymentFields[1])}
                        {textField(paymentFields[2])}
                    </div>
                </Section>

                <Section
                    title="Condiciones comerciales"
                    description="Se copian a cada cotización nueva; puedes ajustarlas en cada una."
                >
                    <textarea
                        id="default_terms"
                        rows={5}
                        value={data.default_terms}
                        onChange={(e) =>
                            setData('default_terms', e.target.value)
                        }
                        placeholder={
                            'Ej.:\n• Forma de pago: 50 % de anticipo y 50 % contra entrega.\n• Tiempo de entrega: 8 días hábiles.\n• Garantía: 6 meses.'
                        }
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                    />
                    <InputError message={errors.default_terms} />
                </Section>

                <Section
                    title="Logo"
                    description="Sube cualquier imagen; la reducimos automáticamente para que pese poco."
                >
                    {(preview ?? logo) && (
                        <img
                            src={preview ?? logo ?? undefined}
                            alt={preview ? 'Logo nuevo' : 'Logo actual'}
                            className="h-16 w-fit rounded-lg border object-contain p-1"
                        />
                    )}
                    <Input
                        id="logo"
                        type="file"
                        accept="image/*"
                        onChange={(e) => chooseLogo(e.target.files?.[0])}
                    />
                    {logoInfo && (
                        <p className="text-xs text-muted-foreground">
                            {logoInfo}
                        </p>
                    )}
                    {progress && (
                        <progress value={progress.percentage} max="100" />
                    )}
                    <InputError message={logoError ?? errors.logo} />
                </Section>

                <Button
                    disabled={processing}
                    className="bg-brand text-white hover:opacity-90"
                >
                    Guardar cambios
                </Button>
            </form>
        </>
    );
}

function Section({
    title,
    description,
    children,
}: {
    title: string;
    description?: string;
    children: ReactNode;
}) {
    return (
        <section className="space-y-4">
            <Heading variant="small" title={title} description={description} />
            {children}
        </section>
    );
}

BusinessSettings.layout = {
    breadcrumbs: [{ title: 'Negocio', href: edit() }],
};
