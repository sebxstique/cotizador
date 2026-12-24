import { Hammer, Palette, PartyPopper, Wrench } from 'lucide-react';
import { useState } from 'react';
import { lineTotal, quoteTotal } from '@/lib/quote';
import { cn } from '@/lib/utils';

type Item = {
    description: string;
    quantity: number;
    unit_price: number;
    tax_rate: number;
};

const examples: {
    key: string;
    label: string;
    icon: typeof Hammer;
    business: string;
    client: string;
    pitch: string;
    items: Item[];
}[] = [
    {
        key: 'hardware',
        label: 'Ferreterías',
        icon: Hammer,
        business: 'Ferretería El Tornillo',
        client: 'Constructora Andina',
        pitch: 'Listas largas de materiales con cantidades y el IVA calculado solo, sin errores de suma.',
        items: [
            {
                description: 'Cemento gris 50 kg',
                quantity: 40,
                unit_price: 32000,
                tax_rate: 19,
            },
            {
                description: 'Varilla corrugada 1/2"',
                quantity: 60,
                unit_price: 21500,
                tax_rate: 19,
            },
            {
                description: 'Arena lavada (m³)',
                quantity: 6,
                unit_price: 85000,
                tax_rate: 0,
            },
            {
                description: 'Bloque #5',
                quantity: 500,
                unit_price: 1900,
                tax_rate: 19,
            },
        ],
    },
    {
        key: 'workshop',
        label: 'Talleres',
        icon: Wrench,
        business: 'Taller Mecánico Ruiz',
        client: 'Carlos Pérez',
        pitch: 'Mano de obra y repuestos en una sola cotización que el cliente aprueba desde el celular.',
        items: [
            {
                description: 'Cambio de pastillas de freno',
                quantity: 1,
                unit_price: 120000,
                tax_rate: 19,
            },
            {
                description: 'Pastillas delanteras',
                quantity: 1,
                unit_price: 185000,
                tax_rate: 19,
            },
            {
                description: 'Líquido de frenos DOT 4',
                quantity: 2,
                unit_price: 28000,
                tax_rate: 19,
            },
            {
                description: 'Revisión general',
                quantity: 1,
                unit_price: 60000,
                tax_rate: 19,
            },
        ],
    },
    {
        key: 'design',
        label: 'Diseño y publicidad',
        icon: Palette,
        business: 'Estudio Creativo',
        client: 'Café La Montaña',
        pitch: 'Proyectos creativos con una presentación profesional que transmite confianza.',
        items: [
            {
                description: 'Diseño de logo',
                quantity: 1,
                unit_price: 350000,
                tax_rate: 0,
            },
            {
                description: 'Tarjetas de presentación x500',
                quantity: 1,
                unit_price: 150000,
                tax_rate: 19,
            },
            {
                description: 'Pendón publicitario 2x1 m',
                quantity: 1,
                unit_price: 120000,
                tax_rate: 19,
            },
            {
                description: 'Menú impreso (unidad)',
                quantity: 20,
                unit_price: 9000,
                tax_rate: 19,
            },
        ],
    },
    {
        key: 'events',
        label: 'Eventos',
        icon: PartyPopper,
        business: 'Banquetes Doña Rosa',
        client: 'Familia Gómez',
        pitch: 'Paquetes por persona y alquiler de equipos, listos para enviar el mismo día.',
        items: [
            {
                description: 'Menú tres tiempos (por persona)',
                quantity: 80,
                unit_price: 45000,
                tax_rate: 8,
            },
            {
                description: 'Alquiler de mesas y sillas',
                quantity: 10,
                unit_price: 35000,
                tax_rate: 19,
            },
            {
                description: 'Meseros (por hora)',
                quantity: 24,
                unit_price: 18000,
                tax_rate: 0,
            },
            {
                description: 'Torta para 80 personas',
                quantity: 1,
                unit_price: 380000,
                tax_rate: 8,
            },
        ],
    },
];

const money = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
});

export function BusinessExamples() {
    const [selected, setSelected] = useState(examples[0].key);
    const example = examples.find((e) => e.key === selected) ?? examples[0];

    return (
        <div className="space-y-8">
            <div
                role="tablist"
                aria-label="Tipos de negocio"
                className="flex flex-wrap justify-center gap-2"
            >
                {examples.map(({ key, label, icon: Icon }) => (
                    <button
                        key={key}
                        role="tab"
                        aria-selected={key === selected}
                        onClick={() => setSelected(key)}
                        className={cn(
                            'flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition',
                            key === selected
                                ? 'bg-brand border-transparent text-white shadow-md shadow-violet-500/25'
                                : 'bg-card hover:border-primary/40 hover:text-primary',
                        )}
                    >
                        <Icon className="size-4" />
                        {label}
                    </button>
                ))}
            </div>

            <div
                key={example.key}
                className="grid animate-in items-center gap-8 duration-500 fade-in slide-in-from-bottom-2 lg:grid-cols-[2fr_3fr]"
            >
                <div className="space-y-3 text-center lg:text-left">
                    <h3 className="text-2xl font-bold">{example.business}</h3>
                    <p className="text-lg text-muted-foreground">
                        {example.pitch}
                    </p>
                </div>

                <div className="rounded-3xl border bg-card p-6 shadow-lg">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 border-b pb-4">
                        <div>
                            <p className="text-sm text-muted-foreground">
                                {example.business}
                            </p>
                            <p className="text-lg font-bold">
                                Cotización para {example.client}
                            </p>
                        </div>
                        <span className="text-xs text-muted-foreground">
                            Ejemplo
                        </span>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="text-left text-muted-foreground">
                                    <th className="py-2 font-medium">
                                        Descripción
                                    </th>
                                    <th className="py-2 text-right font-medium">
                                        Cant.
                                    </th>
                                    <th className="py-2 text-right font-medium">
                                        Subtotal
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {example.items.map((item) => (
                                    <tr key={item.description}>
                                        <td className="py-2.5">
                                            {item.description}
                                        </td>
                                        <td className="py-2.5 text-right">
                                            {item.quantity}
                                        </td>
                                        <td className="py-2.5 text-right font-medium">
                                            {money.format(lineTotal(item))}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="mt-4 flex items-center justify-between rounded-2xl bg-secondary px-4 py-3 text-secondary-foreground">
                        <span className="font-medium">Total con impuestos</span>
                        <span className="text-xl font-extrabold">
                            {money.format(quoteTotal(example.items))}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}
