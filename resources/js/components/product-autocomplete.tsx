import { Package } from 'lucide-react';
import { useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export type CatalogProduct = {
    id: number;
    name: string;
    unit_price: string;
    tax_type: string;
    tax_rate: string;
};

const money = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
});

// Normaliza tildes para que "diseno" encuentre "Diseño"
const normalize = (text: string) =>
    text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// Campo de descripción que sugiere productos del catálogo mientras escribes
export function ProductAutocomplete({
    value,
    products,
    onChange,
    onSelect,
}: {
    value: string;
    products: CatalogProduct[];
    onChange: (value: string) => void;
    onSelect: (product: CatalogProduct) => void;
}) {
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(0);

    const matches =
        value.trim() === ''
            ? []
            : products
                  .filter((p) => normalize(p.name).includes(normalize(value)))
                  .slice(0, 6);
    const showList = open && matches.length > 0;

    const choose = (product: CatalogProduct) => {
        onSelect(product);
        setOpen(false);
    };

    const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (!showList) {
            return;
        }

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActive((i) => (i + 1) % matches.length);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActive((i) => (i - 1 + matches.length) % matches.length);
        } else if (e.key === 'Enter') {
            e.preventDefault();
            choose(matches[active]);
        } else if (e.key === 'Escape') {
            setOpen(false);
        }
    };

    return (
        <div className="relative">
            <Input
                aria-label="Descripción"
                placeholder={
                    products.length > 0
                        ? 'Escribe o busca en tu catálogo'
                        : 'Producto o servicio'
                }
                value={value}
                role="combobox"
                aria-expanded={showList}
                aria-autocomplete="list"
                onChange={(e) => {
                    onChange(e.target.value);
                    setActive(0);
                    setOpen(true);
                }}
                onFocus={() => setOpen(true)}
                // Espera a que un clic en la lista se registre antes de cerrarla
                onBlur={() => setTimeout(() => setOpen(false), 150)}
                onKeyDown={onKeyDown}
            />
            {showList && (
                <ul
                    role="listbox"
                    className="absolute z-20 mt-1 w-full overflow-hidden rounded-xl border bg-popover shadow-lg"
                >
                    {matches.map((product, i) => (
                        <li
                            key={product.id}
                            role="option"
                            aria-selected={i === active}
                            onMouseDown={(e) => {
                                e.preventDefault();
                                choose(product);
                            }}
                            onMouseEnter={() => setActive(i)}
                            className={cn(
                                'flex cursor-pointer items-center justify-between gap-3 px-3 py-2 text-sm',
                                i === active && 'bg-secondary',
                            )}
                        >
                            <span className="flex min-w-0 items-center gap-2">
                                <Package className="size-4 shrink-0 text-primary" />
                                <span className="truncate">{product.name}</span>
                            </span>
                            <span className="shrink-0 text-muted-foreground">
                                {money.format(Number(product.unit_price))}
                            </span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
