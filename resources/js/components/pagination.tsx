import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

// Forma del paginador de Laravel serializado
export type Paginated<T> = {
    data: T[];
    links: { url: string | null; label: string; active: boolean }[];
    from: number | null;
    to: number | null;
    total: number;
    prev_page_url: string | null;
    next_page_url: string | null;
};

export function Pagination({
    page,
    noun,
}: {
    page: Paginated<unknown>;
    noun: string;
}) {
    // Los extremos son "anterior" y "siguiente"
    const numbers = page.links.slice(1, -1);

    if (page.total === 0) {
        return null;
    }

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <p className="text-muted-foreground">
                Mostrando {page.from}–{page.to} de {page.total} {noun}
            </p>
            {numbers.length > 1 && (
                <nav
                    className="flex items-center gap-1"
                    aria-label="Paginación"
                >
                    <PageLink url={page.prev_page_url} label="Anterior">
                        <ChevronLeft className="size-4" />
                    </PageLink>
                    {numbers.map((link, i) => (
                        <PageLink
                            key={i}
                            url={link.url}
                            active={link.active}
                            label={`Página ${link.label}`}
                        >
                            {link.label}
                        </PageLink>
                    ))}
                    <PageLink url={page.next_page_url} label="Siguiente">
                        <ChevronRight className="size-4" />
                    </PageLink>
                </nav>
            )}
        </div>
    );
}

function PageLink({
    url,
    active = false,
    label,
    children,
}: {
    url: string | null;
    active?: boolean;
    label: string;
    children: React.ReactNode;
}) {
    const className = cn(
        'flex size-9 items-center justify-center rounded-lg border font-medium transition',
        active
            ? 'bg-brand border-transparent text-white'
            : 'bg-card hover:border-primary/40 hover:text-primary',
        !url && 'pointer-events-none opacity-40',
    );

    if (!url) {
        return (
            <span className={className} aria-label={label}>
                {children}
            </span>
        );
    }

    return (
        <Link
            href={url}
            preserveScroll
            className={className}
            aria-label={label}
            aria-current={active ? 'page' : undefined}
        >
            {children}
        </Link>
    );
}
