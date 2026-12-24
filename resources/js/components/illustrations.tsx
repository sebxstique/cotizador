import { motion } from 'motion/react';
import type { ReactNode } from 'react';

// Ilustraciones propias en SVG: usan los colores del tema y cambian solas con el modo oscuro

function Frame({ children }: { children: ReactNode }) {
    return (
        <motion.svg
            viewBox="0 0 200 140"
            className="h-32 w-auto"
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
        >
            {/* Halo de fondo */}
            <ellipse cx="100" cy="120" rx="70" ry="10" className="fill-muted" />
            <circle cx="100" cy="66" r="54" className="fill-secondary" />
            {children}
        </motion.svg>
    );
}

// Destellos decorativos que titilan
function Sparkles() {
    return (
        <g className="fill-fuchsia-400">
            {[
                [38, 34, 0],
                [164, 46, 0.6],
                [150, 110, 1.2],
            ].map(([x, y, delay]) => (
                <motion.path
                    key={`${x}-${y}`}
                    d={`M${x} ${y - 6} L${x + 2} ${y - 2} L${x + 6} ${y} L${x + 2} ${y + 2} L${x} ${y + 6} L${x - 2} ${y + 2} L${x - 6} ${y} L${x - 2} ${y - 2} Z`}
                    animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1, 0.8] }}
                    transition={{ duration: 2.4, repeat: Infinity, delay }}
                    style={{ transformOrigin: `${x}px ${y}px` }}
                />
            ))}
        </g>
    );
}

export function QuotesIllustration() {
    return (
        <Frame>
            {/* Hoja de atrás */}
            <rect
                x="72"
                y="24"
                width="64"
                height="84"
                rx="8"
                className="fill-card stroke-border"
                strokeWidth="2"
                transform="rotate(8 104 66)"
            />
            {/* Hoja principal */}
            <rect
                x="64"
                y="20"
                width="64"
                height="88"
                rx="8"
                className="fill-card stroke-primary"
                strokeWidth="2.5"
            />
            <rect
                x="74"
                y="32"
                width="30"
                height="6"
                rx="3"
                className="fill-primary"
            />
            <rect
                x="74"
                y="46"
                width="44"
                height="4"
                rx="2"
                className="fill-muted-foreground/30"
            />
            <rect
                x="74"
                y="56"
                width="36"
                height="4"
                rx="2"
                className="fill-muted-foreground/30"
            />
            <rect
                x="74"
                y="66"
                width="40"
                height="4"
                rx="2"
                className="fill-muted-foreground/30"
            />
            <rect
                x="74"
                y="84"
                width="44"
                height="14"
                rx="4"
                className="fill-secondary"
            />
            <rect
                x="80"
                y="89"
                width="22"
                height="4"
                rx="2"
                className="fill-primary"
            />
            {/* Check verde */}
            <circle cx="130" cy="96" r="14" className="fill-emerald-500" />
            <path
                d="M123 96 l5 5 l9 -10"
                fill="none"
                stroke="white"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <Sparkles />
        </Frame>
    );
}

export function ClientsIllustration() {
    return (
        <Frame>
            {/* Tarjeta de contacto */}
            <rect
                x="50"
                y="34"
                width="100"
                height="64"
                rx="10"
                className="fill-card stroke-primary"
                strokeWidth="2.5"
            />
            <circle cx="76" cy="60" r="12" className="fill-secondary" />
            <circle cx="76" cy="56" r="5" className="fill-primary" />
            <path d="M66 70 q10 -9 20 0" className="fill-primary" />
            <rect
                x="96"
                y="52"
                width="40"
                height="5"
                rx="2.5"
                className="fill-primary"
            />
            <rect
                x="96"
                y="63"
                width="30"
                height="4"
                rx="2"
                className="fill-muted-foreground/30"
            />
            <rect
                x="62"
                y="82"
                width="74"
                height="4"
                rx="2"
                className="fill-muted-foreground/20"
            />
            {/* Burbuja de WhatsApp */}
            <circle cx="144" cy="36" r="13" className="fill-[#25d366]" />
            <path
                d="M138 36 h12 M138 32 h8"
                stroke="white"
                strokeWidth="2.5"
                strokeLinecap="round"
            />
            <Sparkles />
        </Frame>
    );
}

export function CatalogIllustration() {
    return (
        <Frame>
            {/* Cajas apiladas */}
            <rect
                x="56"
                y="62"
                width="44"
                height="40"
                rx="6"
                className="fill-card stroke-primary"
                strokeWidth="2.5"
            />
            <rect
                x="100"
                y="62"
                width="44"
                height="40"
                rx="6"
                className="fill-card stroke-primary"
                strokeWidth="2.5"
            />
            <rect
                x="78"
                y="24"
                width="44"
                height="38"
                rx="6"
                className="fill-secondary stroke-primary"
                strokeWidth="2.5"
            />
            <path
                d="M72 62 v12 M116 62 v12 M94 24 v12"
                className="stroke-primary"
                strokeWidth="2.5"
            />
            {/* Etiqueta de precio */}
            <path
                d="M128 30 h22 l8 10 l-8 10 h-22 z"
                className="fill-amber-400"
            />
            <circle cx="134" cy="40" r="2.5" className="fill-card" />
            <Sparkles />
        </Frame>
    );
}

export function NoResultsIllustration() {
    return (
        <Frame>
            {/* Lupa */}
            <circle
                cx="92"
                cy="60"
                r="26"
                className="fill-card stroke-primary"
                strokeWidth="4"
            />
            <path
                d="M111 79 l22 22"
                className="stroke-primary"
                strokeWidth="8"
                strokeLinecap="round"
            />
            <path
                d="M82 54 q10 -10 20 0"
                fill="none"
                className="stroke-muted-foreground/40"
                strokeWidth="3"
                strokeLinecap="round"
            />
        </Frame>
    );
}
