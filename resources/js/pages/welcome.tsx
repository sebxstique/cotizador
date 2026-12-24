import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    BadgeCheck,
    Calculator,
    Check,
    Clock,
    Eye,
    FileText,
    HelpCircle,
    MessageCircle,
    Send,
    ShieldCheck,
    Smartphone,
    X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import AppLogoIcon from '@/components/app-logo-icon';
import { BusinessExamples } from '@/components/landing/business-examples';
import { Faq } from '@/components/landing/faq';
import { PhoneDemo } from '@/components/landing/phone-demo';
import { PhotoStory } from '@/components/landing/photo-story';
import { Pricing } from '@/components/landing/pricing';
import { Reveal } from '@/components/landing/reveal';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { dashboard, login, register } from '@/routes';

const links = [
    { href: '#como-funciona', label: 'Cómo funciona' },
    { href: '#ejemplos', label: 'Ejemplos' },
    { href: '#precios', label: 'Precios' },
    { href: '#preguntas', label: 'Preguntas' },
];

const pains = [
    {
        icon: Clock,
        title: 'Pierdes tiempo armando cada cotización',
        text: 'Copiar la anterior en Word, cambiar precios, recalcular el IVA a mano y exportar a PDF.',
    },
    {
        icon: HelpCircle,
        title: 'No sabes si el cliente la vio',
        text: 'Envías el PDF y quedas esperando. ¿Lo abrió? ¿Le interesó? ¿Le escribes otra vez?',
    },
    {
        icon: Calculator,
        title: 'Un error de suma te cuesta plata',
        text: 'Un total mal calculado se nota poco profesional o, peor, se come tu ganancia.',
    },
];

const before = [
    'Plantilla de Word que se desordena',
    'Calculadora al lado para el IVA',
    'PDF adjunto que nadie sabe si abrieron',
    '"Hola, ¿pudiste ver la cotización?"',
    'Respuestas perdidas entre chats',
];

const after = [
    'Formulario simple con tus productos',
    'Totales e impuestos calculados solos',
    'Un enlace por WhatsApp con un clic',
    'Sabes al instante cuándo la ven',
    'Tu cliente acepta con un toque',
];

const steps = [
    {
        title: 'Configura tu negocio',
        text: 'Agrega tu logo, NIT y datos de contacto una sola vez.',
    },
    {
        title: 'Crea la cotización',
        text: 'Elige el cliente, agrega los ítems y listo: el total se calcula solo.',
    },
    {
        title: 'Envíala y cierra la venta',
        text: 'Compártela por WhatsApp. Tu cliente la abre y la acepta desde el celular.',
    },
];

const features = [
    {
        icon: FileText,
        title: 'PDF profesional',
        text: 'Con tu logo, NIT y datos. Listo para imprimir o enviar.',
    },
    {
        icon: MessageCircle,
        title: 'Envío por WhatsApp',
        text: 'El mensaje se arma solo con el enlace de la cotización.',
    },
    {
        icon: Eye,
        title: 'Seguimiento automático',
        text: 'Enviada, vista, aceptada, rechazada o vencida, sin que hagas nada.',
    },
    {
        icon: BadgeCheck,
        title: 'Aceptación en línea',
        text: 'Tu cliente responde desde el enlace, sin apps ni cuentas.',
    },
    {
        icon: Smartphone,
        title: 'Desde cualquier lugar',
        text: 'Funciona en el celular y en el computador.',
    },
    {
        icon: ShieldCheck,
        title: 'Datos protegidos',
        text: 'Cada negocio ve solo lo suyo. Enlaces únicos e imposibles de adivinar.',
    },
];

export default function Welcome() {
    const { auth, name } = usePage().props;
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 10);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });

        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const startHref = auth.user ? dashboard() : register();

    return (
        <>
            <Head title="Cotizaciones por WhatsApp para tu negocio" />

            <div className="min-h-screen bg-background">
                {/* Barra de navegación fija */}
                <header
                    className={cn(
                        'sticky top-0 z-40 transition-all',
                        scrolled &&
                            'border-b bg-background/80 shadow-sm backdrop-blur-lg',
                    )}
                >
                    <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
                        <Link
                            href="/"
                            className="flex items-center gap-2 text-lg font-bold"
                        >
                            <span className="bg-brand flex size-9 items-center justify-center rounded-xl text-white shadow-md shadow-violet-500/30">
                                <AppLogoIcon className="size-5" />
                            </span>
                            {name}
                        </Link>
                        <nav className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex">
                            {links.map((link) => (
                                <a
                                    key={link.href}
                                    href={link.href}
                                    className="transition hover:text-foreground"
                                >
                                    {link.label}
                                </a>
                            ))}
                        </nav>
                        <div className="flex items-center gap-2">
                            {auth.user ? (
                                <Button asChild>
                                    <Link href={dashboard()}>Ir al panel</Link>
                                </Button>
                            ) : (
                                <>
                                    <Button
                                        variant="ghost"
                                        className="hidden sm:inline-flex"
                                        asChild
                                    >
                                        <Link href={login()}>
                                            Iniciar sesión
                                        </Link>
                                    </Button>
                                    <Button asChild>
                                        <Link href={register()}>
                                            Empezar gratis
                                        </Link>
                                    </Button>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                <main>
                    {/* Portada */}
                    <section className="relative overflow-hidden">
                        <div className="absolute -top-40 left-1/2 size-[44rem] -translate-x-1/2 rounded-full bg-violet-400/20 blur-3xl dark:bg-violet-600/20" />

                        <div className="relative mx-auto grid max-w-6xl items-center gap-16 px-6 pt-12 pb-24 lg:grid-cols-2 lg:pt-20">
                            <motion.div
                                className="space-y-7 text-center lg:text-left"
                                initial={{ opacity: 0, y: 24 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                    duration: 0.7,
                                    ease: [0.22, 1, 0.36, 1],
                                }}
                            >
                                <span className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-sm font-medium shadow-sm">
                                    <span className="size-2 rounded-full bg-emerald-500" />
                                    Hecho para pequeños negocios en Colombia
                                </span>
                                <h1 className="text-4xl leading-[1.1] font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                                    Envía cotizaciones por WhatsApp y{' '}
                                    <span className="text-brand">
                                        sabe cuándo las aceptan
                                    </span>
                                </h1>
                                <p className="mx-auto max-w-xl text-lg text-muted-foreground lg:mx-0">
                                    Deja atrás Word y la calculadora. Crea
                                    cotizaciones profesionales en minutos,
                                    compártelas con un enlace y tu cliente las
                                    acepta desde el celular.
                                </p>
                                <div className="flex flex-wrap justify-center gap-3 lg:justify-start">
                                    <Button
                                        size="lg"
                                        className="bg-brand h-12 px-6 text-base text-white shadow-lg shadow-violet-500/30 hover:opacity-90"
                                        asChild
                                    >
                                        <Link href={startHref}>
                                            Crear mi primera cotización
                                            <ArrowRight />
                                        </Link>
                                    </Button>
                                    <Button
                                        size="lg"
                                        variant="outline"
                                        className="h-12 px-6 text-base"
                                        asChild
                                    >
                                        <a href="#como-funciona">
                                            Ver cómo funciona
                                        </a>
                                    </Button>
                                </div>
                                <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-muted-foreground lg:justify-start">
                                    {[
                                        'Gratis',
                                        'Sin tarjeta de crédito',
                                        'Listo en 2 minutos',
                                    ].map((item) => (
                                        <li
                                            key={item}
                                            className="flex items-center gap-1.5"
                                        >
                                            <Check className="size-4 text-emerald-500" />
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0, scale: 0.9, y: 30 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                transition={{
                                    duration: 0.8,
                                    delay: 0.2,
                                    ease: [0.22, 1, 0.36, 1],
                                }}
                            >
                                <PhoneDemo />
                            </motion.div>
                        </div>
                    </section>

                    {/* El problema */}
                    <section className="border-y bg-muted/40 py-20">
                        <div className="mx-auto max-w-6xl px-6">
                            <Reveal className="mx-auto max-w-2xl text-center">
                                <p className="font-semibold text-primary">
                                    ¿Te suena?
                                </p>
                                <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                                    Cotizar no debería quitarte el día
                                </h2>
                            </Reveal>
                            <div className="mt-12 grid gap-6 md:grid-cols-3">
                                {pains.map(({ icon: Icon, title, text }, i) => (
                                    <Reveal key={title} delay={i * 120}>
                                        <div className="h-full rounded-2xl border bg-card p-6 shadow-sm">
                                            <span className="flex size-11 items-center justify-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-900/40 dark:text-rose-300">
                                                <Icon className="size-5" />
                                            </span>
                                            <h3 className="mt-4 text-lg font-semibold">
                                                {title}
                                            </h3>
                                            <p className="mt-2 text-muted-foreground">
                                                {text}
                                            </p>
                                        </div>
                                    </Reveal>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* Antes y después */}
                    <section className="mx-auto max-w-6xl px-6 py-24">
                        <Reveal className="mx-auto max-w-2xl text-center">
                            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                                Así cambia tu forma de cotizar
                            </h2>
                        </Reveal>
                        <div className="mt-12 grid gap-6 md:grid-cols-2">
                            <Reveal>
                                <div className="h-full rounded-3xl border bg-card p-8">
                                    <p className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
                                        Antes
                                    </p>
                                    <ul className="mt-6 space-y-4">
                                        {before.map((item) => (
                                            <li
                                                key={item}
                                                className="flex gap-3 text-muted-foreground"
                                            >
                                                <X className="size-5 shrink-0 text-rose-500" />
                                                {item}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </Reveal>
                            <Reveal delay={150}>
                                <div className="bg-brand h-full rounded-3xl p-8 text-white shadow-xl shadow-violet-500/20">
                                    <p className="text-sm font-semibold tracking-wide text-white/80 uppercase">
                                        Con {name}
                                    </p>
                                    <ul className="mt-6 space-y-4">
                                        {after.map((item) => (
                                            <li
                                                key={item}
                                                className="flex gap-3 font-medium"
                                            >
                                                <Check className="size-5 shrink-0" />
                                                {item}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </Reveal>
                        </div>
                    </section>

                    {/* Historia con fotos */}
                    <section className="mx-auto max-w-6xl px-6 py-24">
                        <PhotoStory />
                    </section>

                    {/* Cómo funciona */}
                    <section
                        id="como-funciona"
                        className="scroll-mt-20 bg-muted/40 py-24"
                    >
                        <div className="mx-auto max-w-6xl px-6">
                            <Reveal className="mx-auto max-w-2xl text-center">
                                <p className="font-semibold text-primary">
                                    Cómo funciona
                                </p>
                                <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                                    De la idea a la venta en 3 pasos
                                </h2>
                            </Reveal>
                            <ol className="mt-14 grid gap-8 md:grid-cols-3">
                                {steps.map((step, i) => (
                                    <Reveal key={step.title} delay={i * 150}>
                                        <li className="relative">
                                            <span className="bg-brand flex size-12 items-center justify-center rounded-2xl text-xl font-bold text-white shadow-lg shadow-violet-500/25">
                                                {i + 1}
                                            </span>
                                            <h3 className="mt-5 text-xl font-semibold">
                                                {step.title}
                                            </h3>
                                            <p className="mt-2 text-muted-foreground">
                                                {step.text}
                                            </p>
                                        </li>
                                    </Reveal>
                                ))}
                            </ol>
                        </div>
                    </section>

                    {/* Ejemplos por negocio */}
                    <section
                        id="ejemplos"
                        className="mx-auto max-w-6xl scroll-mt-20 px-6 py-24"
                    >
                        <Reveal className="mx-auto mb-12 max-w-2xl text-center">
                            <p className="font-semibold text-primary">
                                Para tu tipo de negocio
                            </p>
                            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                                Mira cómo se vería tu cotización
                            </h2>
                        </Reveal>
                        <Reveal>
                            <BusinessExamples />
                        </Reveal>
                    </section>

                    {/* Funciones */}
                    <section className="bg-muted/40 py-24">
                        <div className="mx-auto max-w-6xl px-6">
                            <Reveal className="mx-auto max-w-2xl text-center">
                                <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                                    Todo incluido, sin complicaciones
                                </h2>
                            </Reveal>
                            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {features.map(
                                    ({ icon: Icon, title, text }, i) => (
                                        <Reveal
                                            key={title}
                                            delay={(i % 3) * 100}
                                        >
                                            <div className="h-full rounded-2xl border bg-card p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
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
                                        </Reveal>
                                    ),
                                )}
                            </div>
                        </div>
                    </section>

                    {/* Precios */}
                    <section
                        id="precios"
                        className="mx-auto max-w-6xl scroll-mt-20 px-6 py-24"
                    >
                        <Reveal className="mx-auto mb-14 max-w-2xl text-center">
                            <p className="font-semibold text-primary">
                                Precios
                            </p>
                            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                                Empieza gratis, sin letra pequeña
                            </h2>
                        </Reveal>
                        <Reveal>
                            <Pricing />
                        </Reveal>
                    </section>

                    {/* Preguntas frecuentes */}
                    <section
                        id="preguntas"
                        className="scroll-mt-20 bg-muted/40 py-24"
                    >
                        <div className="mx-auto max-w-6xl px-6">
                            <Reveal className="mx-auto mb-12 max-w-2xl text-center">
                                <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                                    Preguntas frecuentes
                                </h2>
                            </Reveal>
                            <Reveal>
                                <Faq />
                            </Reveal>
                        </div>
                    </section>

                    {/* Llamada final */}
                    <section className="mx-auto max-w-6xl px-6 py-24">
                        <Reveal>
                            <div className="bg-brand relative overflow-hidden rounded-3xl px-8 py-16 text-center text-white shadow-2xl shadow-violet-500/30 sm:px-16">
                                <div className="absolute -top-20 -left-20 size-72 rounded-full bg-white/10 blur-2xl" />
                                <div className="absolute -right-20 -bottom-20 size-72 rounded-full bg-fuchsia-300/20 blur-3xl" />
                                <Send className="relative mx-auto size-10 opacity-80" />
                                <h2 className="relative mt-4 text-3xl font-extrabold sm:text-4xl">
                                    Tu próxima cotización puede salir hoy
                                </h2>
                                <p className="relative mx-auto mt-4 max-w-xl text-lg text-white/85">
                                    Crea tu cuenta gratis y envía tu primera
                                    cotización por WhatsApp en menos de 5
                                    minutos.
                                </p>
                                <Button
                                    size="lg"
                                    variant="secondary"
                                    className="relative mt-8 h-12 px-8 text-base"
                                    asChild
                                >
                                    <Link href={startHref}>
                                        Empezar gratis
                                        <ArrowRight />
                                    </Link>
                                </Button>
                            </div>
                        </Reveal>
                    </section>
                </main>

                <footer className="border-t pb-24 sm:pb-0">
                    <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-10 text-sm text-muted-foreground sm:flex-row">
                        <span className="flex items-center gap-2 font-semibold text-foreground">
                            <span className="bg-brand flex size-7 items-center justify-center rounded-lg text-white">
                                <AppLogoIcon className="size-4" />
                            </span>
                            {name}
                        </span>
                        <nav className="flex flex-wrap justify-center gap-5">
                            {links.map((link) => (
                                <a
                                    key={link.href}
                                    href={link.href}
                                    className="hover:text-foreground"
                                >
                                    {link.label}
                                </a>
                            ))}
                        </nav>
                        <span>
                            Hecho con Laravel y React · Fotos de{' '}
                            <a
                                href="https://unsplash.com"
                                target="_blank"
                                rel="noreferrer"
                                className="underline hover:text-foreground"
                            >
                                Unsplash
                            </a>
                        </span>
                    </div>
                </footer>

                {/* Botón fijo en celulares */}
                {!auth.user && (
                    <div
                        className={cn(
                            'fixed inset-x-0 bottom-0 z-40 border-t bg-background/90 p-3 backdrop-blur-lg transition-transform sm:hidden',
                            scrolled ? 'translate-y-0' : 'translate-y-full',
                        )}
                    >
                        <Button
                            size="lg"
                            className="bg-brand w-full text-white"
                            asChild
                        >
                            <Link href={register()}>
                                Empezar gratis
                                <ArrowRight />
                            </Link>
                        </Button>
                    </div>
                )}
            </div>
        </>
    );
}
