import { CheckCheck, CheckCircle2, FileText } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { QuoteStatusBadge } from '@/components/quote-status-badge';
import { cn } from '@/lib/utils';

// Pasos de la animación y el estado que ve el negocio en cada uno
const steps = [
    { status: 'sent', label: 'Enviada', note: 'Enviaste la cotización' },
    {
        status: 'viewed',
        label: 'Vista',
        note: 'Laura la abrió hace un momento',
    },
    { status: 'viewed', label: 'Vista', note: 'Laura la está revisando' },
    {
        status: 'accepted',
        label: 'Aceptada',
        note: '¡Laura aceptó la cotización!',
    },
];

const items = [
    { description: 'Diseño de logo', total: '$ 350.000' },
    { description: 'Tarjetas x500', total: '$ 178.500' },
    { description: 'Pendón 2x1 m', total: '$ 142.800' },
];

export function PhoneDemo() {
    const [step, setStep] = useState(0);

    useEffect(() => {
        // Sin animación si el usuario la desactivó en su sistema
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            setStep(3);

            return;
        }

        const timer = setInterval(
            () => setStep((current) => (current + 1) % steps.length),
            2600,
        );

        return () => clearInterval(timer);
    }, []);

    const current = steps[step];

    return (
        <div className="relative mx-auto w-full max-w-sm">
            <div className="bg-brand absolute inset-6 rounded-[3rem] opacity-30 blur-3xl" />

            {/* Celular */}
            <div className="relative mx-auto w-64 rounded-[2.5rem] border-8 border-slate-900 bg-slate-900 shadow-2xl sm:w-72 dark:border-slate-700">
                <div className="absolute top-0 left-1/2 z-10 h-5 w-24 -translate-x-1/2 rounded-b-2xl bg-slate-900 dark:bg-slate-700" />
                <div className="h-[30rem] overflow-hidden rounded-[2rem] bg-white text-slate-900">
                    <AnimatePresence mode="wait" initial={false}>
                        <motion.div
                            key={step === 0 ? 'chat' : 'quote'}
                            initial={{ opacity: 0, x: 40 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -40 }}
                            transition={{ duration: 0.35, ease: 'easeOut' }}
                            className="h-full"
                        >
                            {step === 0 ? (
                                <ChatScreen />
                            ) : (
                                <QuoteScreen step={step} />
                            )}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>

            {/* Tarjeta del panel del negocio */}
            <motion.div
                className="absolute -bottom-6 -left-4 w-56 rounded-2xl border bg-card p-4 shadow-xl sm:-left-12"
                // Flota suavemente para llamar la atención
                animate={{ y: [0, -8, 0] }}
                transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: 'easeInOut',
                }}
            >
                <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold">
                        Cotización No. 24
                    </span>
                    <AnimatePresence mode="wait">
                        <motion.span
                            key={current.status}
                            initial={{ scale: 0.6, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.6, opacity: 0 }}
                            transition={{
                                type: 'spring',
                                stiffness: 400,
                                damping: 20,
                            }}
                        >
                            <QuoteStatusBadge
                                status={current.status}
                                label={current.label}
                            />
                        </motion.span>
                    </AnimatePresence>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                    {current.note}
                </p>
            </motion.div>
        </div>
    );
}

function ChatScreen() {
    return (
        <div className="flex h-full flex-col bg-[#efeae2]">
            <div className="flex items-center gap-3 bg-[#075e54] px-4 pt-7 pb-3 text-white">
                <span className="flex size-8 items-center justify-center rounded-full bg-white/20 text-sm font-bold">
                    EC
                </span>
                <div className="text-sm leading-tight">
                    <p className="font-semibold">Estudio Creativo</p>
                    <p className="text-xs text-white/70">en línea</p>
                </div>
            </div>
            <div className="flex flex-1 flex-col justify-end gap-2 p-3">
                <div className="max-w-[85%] animate-in self-end rounded-xl rounded-tr-none bg-[#d9fdd3] p-3 text-sm shadow-sm duration-500 fade-in slide-in-from-bottom-4">
                    Hola Laura, te comparto la cotización No. 24:
                    <span className="mt-2 flex items-center gap-2 rounded-lg bg-white/70 p-2 text-xs">
                        <FileText className="size-4 text-violet-600" />
                        <span className="truncate text-sky-700 underline">
                            cotizador.app/q/9b2e…
                        </span>
                    </span>
                    <span className="mt-1 flex items-center justify-end gap-1 text-[10px] text-slate-500">
                        10:24
                        <CheckCheck className="size-3 text-sky-500" />
                    </span>
                </div>
            </div>
        </div>
    );
}

function QuoteScreen({ step }: { step: number }) {
    const accepted = step === 3;

    return (
        <div className="flex h-full animate-in flex-col p-4 pt-8 duration-500 fade-in">
            <p className="text-xs text-slate-500">Estudio Creativo</p>
            <p className="text-lg font-bold">Cotización No. 24</p>
            <ul className="mt-3 divide-y text-sm">
                {items.map((item) => (
                    <li
                        key={item.description}
                        className="flex justify-between py-2"
                    >
                        <span>{item.description}</span>
                        <span className="font-medium">{item.total}</span>
                    </li>
                ))}
            </ul>
            <div className="mt-3 flex justify-between rounded-xl bg-indigo-50 px-3 py-2 font-bold text-indigo-700">
                <span>Total</span>
                <span>$ 671.300</span>
            </div>

            <div className="mt-auto space-y-2">
                {accepted ? (
                    <div className="flex animate-in flex-col items-center gap-2 rounded-xl bg-emerald-50 p-4 text-center text-emerald-700 duration-300 zoom-in-95 fade-in">
                        <CheckCircle2 className="size-8" />
                        <p className="text-sm font-semibold">
                            ¡Gracias! Aceptaste esta cotización.
                        </p>
                    </div>
                ) : (
                    <>
                        <div
                            className={cn(
                                'rounded-xl bg-indigo-600 py-2.5 text-center text-sm font-semibold text-white transition',
                                step === 2 && 'scale-95 ring-4 ring-indigo-300',
                            )}
                        >
                            Aceptar cotización
                        </div>
                        <div className="rounded-xl border py-2.5 text-center text-sm font-semibold text-slate-600">
                            Rechazar
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
