import { ChevronDown } from 'lucide-react';

const questions = [
    {
        question: '¿Mi cliente necesita instalar algo o crear una cuenta?',
        answer: 'No. Recibe un enlace por WhatsApp, lo abre en el navegador de su celular y puede aceptar o rechazar con un toque.',
    },
    {
        question: '¿Cómo sé si mi cliente ya vio la cotización?',
        answer: 'El estado cambia solo: pasa a "Vista" cuando tu cliente abre el enlace y a "Aceptada" o "Rechazada" cuando responde. Si pasa la fecha de validez sin respuesta, queda "Vencida".',
    },
    {
        question: '¿Puedo poner el logo y los datos de mi negocio?',
        answer: 'Sí. Agregas tu logo, NIT, teléfono y dirección una sola vez, y aparecen en todas tus cotizaciones y en el PDF.',
    },
    {
        question:
            '¿Qué pasa si mi cliente me responde por WhatsApp en vez de usar el botón?',
        answer: 'Puedes marcar la cotización como aceptada o rechazada tú mismo desde tu panel.',
    },
    {
        question: '¿Funciona desde el celular?',
        answer: 'Sí. Puedes crear y enviar cotizaciones desde el celular o el computador.',
    },
    {
        question: '¿Mis datos están seguros?',
        answer: 'Cada negocio solo ve sus propios clientes y cotizaciones. Los enlaces que compartes usan un código único imposible de adivinar, y puedes activar la verificación en dos pasos.',
    },
];

export function Faq() {
    return (
        <div className="mx-auto max-w-3xl divide-y rounded-3xl border bg-card shadow-sm">
            {questions.map(({ question, answer }) => (
                <details key={question} className="group px-6 py-5">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">
                        {question}
                        <ChevronDown className="size-5 shrink-0 text-muted-foreground transition group-open:rotate-180" />
                    </summary>
                    <p className="mt-3 text-muted-foreground">{answer}</p>
                </details>
            ))}
        </div>
    );
}
