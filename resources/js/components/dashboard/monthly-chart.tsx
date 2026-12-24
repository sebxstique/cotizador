import { motion } from 'motion/react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type MonthData = { label: string; quoted: number; accepted: number };

// Colores validados con el script de dataviz (claro y oscuro)
const series = [
    {
        key: 'quoted',
        label: 'Cotizado',
        color: 'bg-[#4f46e5] dark:bg-[#6366f1]',
    },
    { key: 'accepted', label: 'Aceptado', color: 'bg-[#059669]' },
] as const;

const money = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
});

const compact = new Intl.NumberFormat('es-CO', {
    notation: 'compact',
    maximumFractionDigits: 1,
});

export function MonthlyChart({ months }: { months: MonthData[] }) {
    const [showTable, setShowTable] = useState(false);
    const [hovered, setHovered] = useState<number | null>(null);

    const max = Math.max(...months.map((m) => m.quoted), 0);
    const ticks = max > 0 ? [max, max / 2, 0] : [0];

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <ul className="flex gap-4 text-sm text-muted-foreground">
                    {series.map((s) => (
                        <li key={s.key} className="flex items-center gap-2">
                            <span
                                className={cn('size-3 rounded-sm', s.color)}
                            />
                            {s.label}
                        </li>
                    ))}
                </ul>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowTable(!showTable)}
                >
                    {showTable ? 'Ver gráfica' : 'Ver como tabla'}
                </Button>
            </div>

            {showTable ? (
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b text-left text-muted-foreground">
                            <th className="py-2 font-medium">Mes</th>
                            <th className="py-2 text-right font-medium">
                                Cotizado
                            </th>
                            <th className="py-2 text-right font-medium">
                                Aceptado
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {months.map((m) => (
                            <tr key={m.label}>
                                <td className="py-2">{m.label}</td>
                                <td className="py-2 text-right">
                                    {money.format(m.quoted)}
                                </td>
                                <td className="py-2 text-right">
                                    {money.format(m.accepted)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            ) : (
                <div className="flex gap-3">
                    {/* Eje Y */}
                    <div className="flex h-56 flex-col justify-between pb-6 text-right text-xs text-muted-foreground">
                        {ticks.map((tick, i) => (
                            <span key={i}>{compact.format(tick)}</span>
                        ))}
                    </div>

                    <div className="relative flex-1">
                        {/* Líneas guía */}
                        <div className="pointer-events-none absolute inset-x-0 top-0 bottom-6 flex flex-col justify-between">
                            {ticks.map((_, i) => (
                                <div
                                    key={i}
                                    className="border-t border-dashed border-border"
                                />
                            ))}
                        </div>

                        <div className="relative flex h-56 items-end">
                            {months.map((m, i) => (
                                <div
                                    key={m.label}
                                    className="relative flex h-full flex-1 flex-col items-center justify-end"
                                    onMouseEnter={() => setHovered(i)}
                                    onMouseLeave={() => setHovered(null)}
                                >
                                    {hovered === i && (
                                        <div className="absolute bottom-full z-10 mb-1 w-40 rounded-lg border bg-popover p-2 text-xs shadow-lg">
                                            <p className="mb-1 font-semibold">
                                                {m.label}
                                            </p>
                                            {series.map((s) => (
                                                <p
                                                    key={s.key}
                                                    className="flex items-center justify-between gap-2"
                                                >
                                                    <span className="flex items-center gap-1.5 text-muted-foreground">
                                                        <span
                                                            className={cn(
                                                                'size-2 rounded-sm',
                                                                s.color,
                                                            )}
                                                        />
                                                        {s.label}
                                                    </span>
                                                    {money.format(m[s.key])}
                                                </p>
                                            ))}
                                        </div>
                                    )}

                                    <div
                                        className={cn(
                                            'flex h-[calc(100%-1.5rem)] w-full max-w-14 items-end justify-center gap-0.5 rounded-md px-1 transition-colors',
                                            hovered === i && 'bg-muted/60',
                                        )}
                                    >
                                        {series.map((s, si) => (
                                            // Las barras crecen desde la base, mes por mes
                                            <motion.div
                                                key={s.key}
                                                className={cn(
                                                    'w-1/2 max-w-5 rounded-t-[4px]',
                                                    s.color,
                                                )}
                                                initial={{ height: 0 }}
                                                animate={{
                                                    height: `${max > 0 ? (m[s.key] / max) * 100 : 0}%`,
                                                }}
                                                transition={{
                                                    duration: 0.6,
                                                    ease: 'easeOut',
                                                    delay: i * 0.06 + si * 0.04,
                                                }}
                                            />
                                        ))}
                                    </div>
                                    <span className="h-6 pt-1.5 text-xs text-muted-foreground">
                                        {m.label}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
