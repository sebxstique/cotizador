import type { Breakdown } from '@/lib/quote';
import { cn } from '@/lib/utils';

const money = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 2,
});

// Subtotal, impuestos, total y, si hay retenciones, el neto a pagar
export function QuoteBreakdown({
    breakdown,
    className,
}: {
    breakdown: Breakdown;
    className?: string;
}) {
    const withholdings = [
        {
            label: 'Retención en la fuente',
            value: breakdown.withholding_income,
        },
        { label: 'ReteIVA', value: breakdown.withholding_vat },
        { label: 'ReteICA', value: breakdown.withholding_ica },
    ].filter((w) => w.value > 0);

    const row = (label: string, value: number, negative = false) => (
        <div key={label} className="flex justify-between gap-4">
            <dt className="text-muted-foreground">{label}</dt>
            <dd>
                {negative ? '− ' : ''}
                {money.format(value)}
            </dd>
        </div>
    );

    return (
        <dl className={cn('space-y-2 text-sm', className)}>
            {breakdown.discount > 0 && (
                <>
                    {row('Antes de descuento', breakdown.gross)}
                    {row('Descuento', breakdown.discount, true)}
                </>
            )}
            {row('Subtotal', breakdown.subtotal)}
            {breakdown.vat > 0 && row('IVA', breakdown.vat)}
            {breakdown.consumption > 0 &&
                row('Impuesto al consumo', breakdown.consumption)}
            <div className="flex items-baseline justify-between gap-4 rounded-xl bg-secondary px-3 py-2 text-secondary-foreground">
                <dt className="font-semibold">Total</dt>
                <dd className="text-xl font-extrabold tracking-tight">
                    {money.format(breakdown.total)}
                </dd>
            </div>
            {withholdings.length > 0 && (
                <>
                    {withholdings.map((w) => row(w.label, w.value, true))}
                    <div className="flex items-baseline justify-between gap-4 border-t pt-2">
                        <dt className="font-semibold">Neto a pagar</dt>
                        <dd className="text-lg font-bold">
                            {money.format(breakdown.net)}
                        </dd>
                    </div>
                </>
            )}
        </dl>
    );
}
