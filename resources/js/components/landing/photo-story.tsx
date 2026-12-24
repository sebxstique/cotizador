import { Check, CheckCircle2, TrendingUp } from 'lucide-react';
import { motion } from 'motion/react';

// Fotos de Unsplash (licencia libre), guardadas en public/images/landing
const photos = {
    owner: '/images/landing/owner.jpg',
    bakery: '/images/landing/bakery.jpg',
    baker: '/images/landing/baker.jpg',
};

const points = [
    'Cotiza desde el celular, entre cliente y cliente',
    'Tu logo y tus datos en cada cotización',
    'Sin conocimientos técnicos: si usas WhatsApp, ya sabes usarlo',
];

const photo = (delay: number) => ({
    initial: { opacity: 0, y: 30 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.3 },
    transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as const },
});

export function PhotoStory() {
    return (
        <div className="grid items-center gap-14 lg:grid-cols-2">
            <div className="relative">
                <div className="grid grid-cols-2 gap-4">
                    <motion.img
                        {...photo(0)}
                        src={photos.owner}
                        alt="Emprendedora sonriendo en su propio local"
                        loading="lazy"
                        className="row-span-2 h-full max-h-[30rem] w-full rounded-3xl object-cover shadow-xl"
                    />
                    <motion.img
                        {...photo(0.15)}
                        src={photos.bakery}
                        alt="Mostrador de una panadería con pan recién horneado"
                        loading="lazy"
                        className="aspect-[4/3] w-full rounded-3xl object-cover shadow-lg"
                    />
                    <motion.img
                        {...photo(0.3)}
                        src={photos.baker}
                        alt="Persona con una bandeja de pan casero"
                        loading="lazy"
                        className="aspect-[4/3] w-full rounded-3xl object-cover shadow-lg"
                    />
                </div>

                {/* Tarjetas flotantes que muestran la app en acción */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{
                        type: 'spring',
                        delay: 0.6,
                        stiffness: 260,
                        damping: 18,
                    }}
                    className="absolute -bottom-6 left-4 flex items-center gap-3 rounded-2xl border bg-card p-3 pr-5 shadow-xl sm:left-8"
                >
                    <span className="flex size-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300">
                        <CheckCircle2 className="size-5" />
                    </span>
                    <span className="text-sm">
                        <span className="block font-semibold">
                            ¡Cotización aceptada!
                        </span>
                        <span className="text-muted-foreground">
                            Hace un momento
                        </span>
                    </span>
                </motion.div>
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{
                        type: 'spring',
                        delay: 0.8,
                        stiffness: 260,
                        damping: 18,
                    }}
                    className="absolute -top-5 right-2 flex items-center gap-3 rounded-2xl border bg-card p-3 pr-5 shadow-xl sm:right-6"
                >
                    <span className="bg-brand flex size-10 items-center justify-center rounded-full text-white">
                        <TrendingUp className="size-5" />
                    </span>
                    <span className="text-sm">
                        <span className="block text-muted-foreground">
                            Cotizado este mes
                        </span>
                        <span className="font-bold">$ 4.250.000</span>
                    </span>
                </motion.div>
            </div>

            <div className="space-y-6">
                <p className="font-semibold text-primary">
                    Hecho para negocios como el tuyo
                </p>
                <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                    Tú haces lo que sabes hacer.{' '}
                    <span className="text-brand">Nosotros, el papeleo.</span>
                </h2>
                <p className="text-lg text-muted-foreground">
                    Pensado para peluquerías, panaderías, talleres, ferreterías,
                    diseñadores y cualquier negocio que viva de cotizar.
                </p>
                <ul className="space-y-3">
                    {points.map((point, i) => (
                        <motion.li
                            key={point}
                            initial={{ opacity: 0, x: -16 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.2 + i * 0.12 }}
                            className="flex items-start gap-3"
                        >
                            <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                                <Check className="size-4" />
                            </span>
                            {point}
                        </motion.li>
                    ))}
                </ul>
            </div>
        </div>
    );
}
