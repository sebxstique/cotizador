import { router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useRef, useState } from 'react';
import { Input } from '@/components/ui/input';

// Busca mientras escribes, esperando a que termines de teclear
export function SearchInput({
    value,
    placeholder,
    params = {},
}: {
    value: string;
    placeholder: string;
    params?: Record<string, string | undefined>;
}) {
    const [query, setQuery] = useState(value);
    const timer = useRef<number | undefined>(undefined);

    const search = (text: string) => {
        setQuery(text);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => {
            router.get(
                window.location.pathname,
                { ...params, q: text || undefined },
                { preserveState: true, preserveScroll: true, replace: true },
            );
        }, 300);
    };

    return (
        <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
                type="search"
                value={query}
                onChange={(e) => search(e.target.value)}
                placeholder={placeholder}
                aria-label={placeholder}
                className="pl-9"
            />
        </div>
    );
}
