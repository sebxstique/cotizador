import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    BadgeCheck,
    Eye,
    FileText,
    MessageCircle,
    Send,
    Sparkles,
} from 'lucide-react';
import AppLogoIcon from '@/components/app-logo-icon';
import { Button } from '@/components/ui/button';
import { dashboard, login, register } from '@/routes';

const features = [
    {
        icon: FileText,
        title: 'Cotizaciones en minutos',
        text: 'Agrega ítems, cantidades e impuestos. El total se calcula solo.',
    },
    {
        icon: MessageCircle,
        title: 'Envío por WhatsApp',
        text: 'Comparte un enlace con un clic, directo al celular de tu cliente.',
    },
    {
        icon: Eye,
        title: 'Sabes cuándo la ven',
        text: 'El estado cambia solo: enviada, vista, aceptada o vencida.',
    },
    {
        icon: BadgeCheck,
        title: 'Aceptación en línea',
        text: 'Tu cliente acepta o rechaza desde el enlace, sin descargar nada.',
    },
];

const steps = [
    'Registra tus clientes y los datos de tu negocio.',
    'Crea la cotización con tus productos o servicios.',
    'Envíala por WhatsApp y recibe la respuesta en línea.',
];

// Cotización de ejemplo para la portada
const sampleItems = [
    { description: 'Diseño de logo', total: '$ 350.000' },
    { description: 'Tarjetas de presentación x500', total: '$ 178.500' },
    { description: 'Pendón publicitario', total: '$ 142.800' },
];

export default function Welcome() {
    const { auth, name } = usePage().props;

    return (
        <>
            <Head title="Cotizaciones fáciles para tu negocio" />

            <div className="min-h-screen bg-background">
                <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
                    <Link
                        href="/"
                        className="flex items-center gap-2 text-lg font-bold"
                    >
                        <span className="bg-brand flex size-9 items-center justify-center rounded-xl text-white shadow-md shadow-violet-500/30">
                            <AppLogoIcon className="size-5" />
                        </span>
                        {name}
                    </Link>
                    <nav className="flex items-center gap-2">
                        {auth.user ? (
                            <Button asChild>
                                <Link href={dashboard()}>Ir al panel</Link>
                            </Button>
                        ) : (
                            <>
                                <Button variant="ghost" asChild>
                                    <Link href={login()}>Iniciar sesión</Link>
                                </Button>
                                <Button asChild>
                                    <Link href={register()}>Crear cuenta</Link>
                                </Button>
                            </>
                        )}
                    </nav>
                </header>

                <main>
                    <section className="relative overflow-hidden">
                        <div className="absolute -top-40 left-1/2 -z-0 size-[40rem] -translate-x-1/2 rounded-full bg-violet-400/20 blur-3xl dark:bg-violet-600/20" />

                        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 py-16 lg:grid-cols-2 lg:py-24">
                            <div className="space-y-6">
                                <span className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-sm font-medium text-primary shadow-sm">
                                    <Sparkles className="size-4" />
                                    Para pequeños negocios
                                </span>
                                <h1 className="text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl">
                                    Cotiza en minutos y{' '}
                                    <span className="text-brand">
                                        cierra más ventas
                                    </span>
                                </h1>
                                <p className="max-w-lg text-lg text-muted-foreground">
                                    Crea cotizaciones profesionales, envíalas
                                    por WhatsApp y entérate al instante cuando
                                    tu cliente las ve y las acepta.
                                </p>
                                <div className="flex flex-wrap gap-3">
                                    <Button
                                        size="lg"
                                        className="bg-brand text-white shadow-lg shadow-violet-500/30 hover:opacity-90"
                                        asChild
                                    >
                                        <Link
                                            href={
                                                auth.user
                                                    ? dashboard()
                                                    : register()
                                            }
                                        >
                                            Empezar gratis
                                            <ArrowRight />
                                        </Link>
                                    </Button>
                                    {!auth.user && (
                                        <Button
                                            size="lg"
                                            variant="outline"
                                            asChild
                                        >
                                            <Link href={login()}>
                                                Ya tengo cuenta
                                            </Link>
                                        </Button>
                                    )}
                                </div>
                            </div>

                            <div className="relative mx-auto w-full max-w-md">
                                <div className="bg-brand absolute inset-0 rotate-3 rounded-3xl opacity-20 blur-xl" />
                                <div className="relative space-y-5 rounded-3xl border bg-card p-6 shadow-xl">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm text-muted-foreground">
                                                Estudio Creativo
                                            </p>
                                            <p className="text-lg font-bold">
                                                Cotización No. 24
                                            </p>
                                        </div>
                                        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                                            Aceptada
                                        </span>
                                    </div>
                                    <ul className="divide-y text-sm">
                                        {sampleItems.map((item) => (
                                            <li
                                                key={item.description}
                                                className="flex justify-between py-3"
                                            >
                                                <span>{item.description}</span>
                                                <span className="font-medium">
                                                    {item.total}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                    <div className="flex items-center justify-between rounded-2xl bg-secondary px-4 py-3">
                                        <span className="font-medium text-secondary-foreground">
                                            Total
                                        </span>
                                        <span className="text-xl font-extrabold text-secondary-foreground">
                                            $ 671.300
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <Send className="size-4" />
                                        Enviada por WhatsApp · vista hace 2 h
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="mx-auto max-w-6xl px-6 py-16">
                        <h2 className="text-center text-3xl font-bold tracking-tight">
                            Todo lo que necesitas para cotizar
                        </h2>
                        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                            {features.map(({ icon: Icon, title, text }) => (
                                <div
                                    key={title}
                                    className="rounded-2xl border bg-card p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                                >
                                    <span className="flex size-11 items-center justify-center rounded-xl bg-secondary text-primary">
                                        <Icon className="size-5" />
                                    </span>
                                    <h3 className="mt-4 font-semibold">
                                        {title}
                                    </h3>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        {text}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="mx-auto max-w-6xl px-6 py-16">
                        <div className="bg-brand relative overflow-hidden rounded-3xl p-8 text-white sm:p-12">
                            <div className="absolute -right-20 -bottom-20 size-72 rounded-full bg-white/10 blur-2xl" />
                            <h2 className="relative text-3xl font-bold">
                                Así de fácil
                            </h2>
                            <ol className="relative mt-8 grid gap-6 md:grid-cols-3">
                                {steps.map((step, index) => (
                                    <li key={step} className="space-y-3">
                                        <span className="flex size-10 items-center justify-center rounded-full bg-white/20 text-lg font-bold">
                                            {index + 1}
                                        </span>
                                        <p className="text-white/90">{step}</p>
                                    </li>
                                ))}
                            </ol>
                            {!auth.user && (
                                <Button
                                    size="lg"
                                    variant="secondary"
                                    className="relative mt-10"
                                    asChild
                                >
                                    <Link href={register()}>
                                        Crear mi cuenta gratis
                                        <ArrowRight />
                                    </Link>
                                </Button>
                            )}
                        </div>
                    </section>
                </main>

                <footer className="py-10 text-center text-sm text-muted-foreground">
                    {name} · Hecho con Laravel y React
                </footer>
            </div>
        </>
    );
}
