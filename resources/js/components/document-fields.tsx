import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { documentTypes, nitCheckDigit } from '@/lib/colombia';

const selectClass =
    'h-9 rounded-md border border-input bg-background px-3 text-sm shadow-xs focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none';

// Tipo y número de documento; en un NIT muestra el dígito de verificación
export function DocumentFields({
    type,
    number,
    onTypeChange,
    onNumberChange,
    errors,
    optional = false,
}: {
    type: string;
    number: string;
    onTypeChange: (value: string) => void;
    onNumberChange: (value: string) => void;
    errors: { document_type?: string; document_number?: string };
    optional?: boolean;
}) {
    const checkDigit = type === 'nit' ? nitCheckDigit(number) : null;

    return (
        <div className="grid gap-4 sm:grid-cols-[12rem_1fr]">
            <div className="grid gap-2">
                <Label htmlFor="document_type">Tipo de documento</Label>
                <select
                    id="document_type"
                    value={type}
                    onChange={(e) => onTypeChange(e.target.value)}
                    className={selectClass}
                >
                    {optional && <option value="">Sin documento</option>}
                    {documentTypes.map((t) => (
                        <option key={t.value} value={t.value}>
                            {t.label}
                        </option>
                    ))}
                </select>
                <InputError message={errors.document_type} />
            </div>
            <div className="grid gap-2">
                <Label htmlFor="document_number">Número</Label>
                <div className="flex items-center gap-2">
                    <Input
                        id="document_number"
                        value={number}
                        disabled={optional && !type}
                        inputMode={type === 'passport' ? 'text' : 'numeric'}
                        placeholder={
                            type === 'nit'
                                ? 'Sin dígito de verificación'
                                : 'Solo números'
                        }
                        onChange={(e) => onNumberChange(e.target.value)}
                    />
                    {type === 'nit' && (
                        <span
                            className="flex h-9 min-w-14 items-center justify-center rounded-md border bg-muted px-2 text-sm font-semibold"
                            title="Dígito de verificación calculado"
                        >
                            DV {checkDigit ?? '–'}
                        </span>
                    )}
                </div>
                {type === 'nit' && (
                    <p className="text-xs text-muted-foreground">
                        Calculamos el dígito de verificación con el algoritmo de
                        la DIAN.
                    </p>
                )}
                <InputError message={errors.document_number} />
            </div>
        </div>
    );
}
