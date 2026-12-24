import { Link, usePage } from '@inertiajs/react';
import { CheckCircle2 } from 'lucide-react';
import AppLogoIcon from '@/components/app-logo-icon';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

const benefits = [
    'Crea cotizaciones profesionales en minutos',
    'Compártelas por WhatsApp con un clic',
    'Tus clientes las aceptan desde el celular',
];

export default function AuthSplitLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const { name } = usePage().props;

    return (
        <div className="grid min-h-dvh lg:grid-cols-2">
            <div className="bg-brand relative hidden flex-col justify-between overflow-hidden p-10 text-white lg:flex">
                {/* Foto mezclada con el degradado de marca */}
                <img
                    src="/images/landing/owner.jpg"
                    alt=""
                    className="absolute inset-0 size-full object-cover opacity-25 mix-blend-overlay"
                />
                {/* Círculos decorativos */}
                <div className="absolute -top-24 -right-24 size-96 rounded-full bg-white/10 blur-2xl" />
                <div className="absolute -bottom-32 -left-16 size-96 rounded-full bg-fuchsia-300/20 blur-3xl" />

                <Link
                    href={home()}
                    className="relative flex items-center gap-3 text-xl font-bold"
                >
                    <span className="flex size-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
                        <AppLogoIcon className="size-6" />
                    </span>
                    {name}
                </Link>

                <div className="relative space-y-6">
                    <h2 className="text-4xl leading-tight font-extrabold">
                        Cotiza, comparte y cierra más ventas.
                    </h2>
                    <ul className="space-y-3 text-white/90">
                        {benefits.map((benefit) => (
                            <li
                                key={benefit}
                                className="flex items-center gap-3"
                            >
                                <CheckCircle2 className="size-5 shrink-0" />
                                {benefit}
                            </li>
                        ))}
                    </ul>
                </div>

                <p className="relative text-sm text-white/70">
                    Hecho para pequeños negocios.
                </p>
            </div>

            <div className="flex items-center justify-center p-6 sm:p-10">
                <div className="flex w-full max-w-sm flex-col gap-8">
                    <Link
                        href={home()}
                        className="flex items-center justify-center gap-2 text-lg font-bold lg:hidden"
                    >
                        <span className="bg-brand flex size-10 items-center justify-center rounded-xl text-white">
                            <AppLogoIcon className="size-6" />
                        </span>
                        {name}
                    </Link>
                    <div className="space-y-2">
                        <h1 className="text-2xl font-bold tracking-tight">
                            {title}
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            {description}
                        </p>
                    </div>
                    {children}
                </div>
            </div>
        </div>
    );
}
