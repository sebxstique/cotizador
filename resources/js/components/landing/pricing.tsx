import { Link } from '@inertiajs/react';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { register } from '@/routes';

// Gratis: lo que la app ya hace. Pro: funciones planeadas
const plans = [
    {
        name: 'Gratis',
        price: '$0',
        period: 'para siempre',
        description: 'Todo lo que necesitas para empezar a cotizar hoy.',
        features: [
            'Clientes y cotizaciones ilimitadas',
            'PDF con tu logo y datos',
            'Envío por WhatsApp',
            'Aceptación en línea',
            'Estados automáticos',
        ],
        available: true,
    },
    {
        name: 'Pro',
        price: '$29.900',
        period: 'al mes',
        description: 'Para negocios que cotizan todos los días.',
        features: [
            'Todo lo del plan Gratis',
            'Recordatorios automáticos al cliente',
            'Varios usuarios por negocio',
            'Reportes de ventas',
            'Plantillas de cotización',
        ],
        available: false,
    },
];

export function Pricing() {
    return (
        <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
            {plans.map((plan) => (
                <div
                    key={plan.name}
                    className={cn(
                        'relative flex flex-col rounded-3xl border bg-card p-8 shadow-sm',
                        plan.available &&
                            'border-primary/40 shadow-xl ring-1 shadow-violet-500/10 ring-primary/20',
                    )}
                >
                    {plan.available ? (
                        <span className="bg-brand absolute -top-3 left-8 rounded-full px-3 py-1 text-xs font-semibold text-white">
                            Recomendado para empezar
                        </span>
                    ) : (
                        <span className="absolute -top-3 left-8 rounded-full border bg-card px-3 py-1 text-xs font-semibold text-muted-foreground">
                            Próximamente
                        </span>
                    )}

                    <h3 className="text-xl font-bold">{plan.name}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {plan.description}
                    </p>
                    <p className="mt-6 flex items-baseline gap-2">
                        <span className="text-4xl font-extrabold tracking-tight">
                            {plan.price}
                        </span>
                        <span className="text-muted-foreground">
                            {plan.period}
                        </span>
                    </p>

                    <ul className="my-8 space-y-3 text-sm">
                        {plan.features.map((feature) => (
                            <li key={feature} className="flex gap-3">
                                <Check className="size-5 shrink-0 text-primary" />
                                {feature}
                            </li>
                        ))}
                    </ul>

                    {plan.available ? (
                        <Button
                            size="lg"
                            className="bg-brand mt-auto text-white hover:opacity-90"
                            asChild
                        >
                            <Link href={register()}>Crear cuenta gratis</Link>
                        </Button>
                    ) : (
                        <Button
                            size="lg"
                            variant="outline"
                            className="mt-auto"
                            disabled
                        >
                            Disponible pronto
                        </Button>
                    )}
                </div>
            ))}
        </div>
    );
}
