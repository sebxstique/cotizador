import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, Info } from 'lucide-react';
import type { ReactNode } from 'react';
import AppLogoIcon from '@/components/app-logo-icon';
import { home } from '@/routes';

export type LegalSection = { title: string; body: ReactNode };

export function LegalPage({
    title,
    updated,
    sections,
}: {
    title: string;
    updated: string;
    sections: LegalSection[];
}) {
    const { name } = usePage().props;

    return (
        <>
            <Head title={title} />

            <div className="min-h-screen bg-muted/40 px-4 py-10">
                <article className="mx-auto max-w-3xl space-y-8 rounded-3xl border bg-card p-6 shadow-sm sm:p-10">
                    <header className="space-y-4">
                        <Link
                            href={home()}
                            className="inline-flex items-center gap-2 font-bold"
                        >
                            <span className="bg-brand flex size-8 items-center justify-center rounded-lg text-white">
                                <AppLogoIcon className="size-4" />
                            </span>
                            {name}
                        </Link>
                        <h1 className="text-3xl font-extrabold tracking-tight">
                            {title}
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Última actualización: {updated}
                        </p>
                        <p className="flex gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                            <Info className="size-4 shrink-0" />
                            Documento de referencia de un proyecto de
                            portafolio. Antes de operar comercialmente debe
                            revisarlo un abogado.
                        </p>
                    </header>

                    {sections.map((section, i) => (
                        <section key={section.title} className="space-y-2">
                            <h2 className="text-lg font-semibold">
                                {i + 1}. {section.title}
                            </h2>
                            <div className="space-y-2 leading-relaxed text-muted-foreground">
                                {section.body}
                            </div>
                        </section>
                    ))}

                    <Link
                        href={home()}
                        className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                    >
                        <ArrowLeft className="size-4" />
                        Volver al inicio
                    </Link>
                </article>
            </div>
        </>
    );
}
