import { motion } from 'motion/react';
import type { ReactNode } from 'react';

// Aparece suavemente al entrar en pantalla, una sola vez
export function Reveal({
    children,
    delay = 0,
    className,
}: {
    children: ReactNode;
    delay?: number;
    className?: string;
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
                duration: 0.6,
                ease: [0.22, 1, 0.36, 1],
                delay: delay / 1000,
            }}
            className={className}
        >
            {children}
        </motion.div>
    );
}
