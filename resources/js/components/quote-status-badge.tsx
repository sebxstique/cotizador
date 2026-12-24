import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const colors: Record<string, string> = {
    draft: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    sent: 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300',
    viewed: 'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300',
    accepted:
        'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
    rejected:
        'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
    expired:
        'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
};

export function QuoteStatusBadge({
    status,
    label,
}: {
    status: string;
    label: string;
}) {
    return (
        <Badge className={cn('border-transparent', colors[status])}>
            {label}
        </Badge>
    );
}
