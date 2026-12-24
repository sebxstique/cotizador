import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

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
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        phone: '',
        email: '',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/clients', { onSuccess: () => reset() });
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
                    <Button
                        type="submit"
                        disabled={processing}
                        className="md:mt-6"
                    >
                        Guardar
                    </Button>
                </form>

                <table className="w-full text-left text-sm">
                    <thead>
                        <tr className="border-b">
                            {fields.map(({ key, label }) => (
                                <th key={key} className="py-2">
                                    {label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {clients.map((client) => (
                            <tr key={client.id} className="border-b">
                                <td className="py-2">{client.name}</td>
                                <td>{client.phone ?? '-'}</td>
                                <td>{client.email ?? '-'}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    );
}

Index.layout = {
    breadcrumbs: [{ title: 'Clientes', href: '/clients' }],
};
