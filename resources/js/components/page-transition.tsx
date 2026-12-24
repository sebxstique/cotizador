import { usePage } from '@inertiajs/react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';

// Entrada suave de cada página: aparece y sube unos píxeles
export function PageTransition({ children }: { children: ReactNode }) {
    const { url } = usePage();
    // Sin la query: filtrar o paginar no repite la animación
    const path = url.split('?')[0];

    return (
        <motion.div
            key={path}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="flex flex-1 flex-col"
        >
            {children}
        </motion.div>
    );
}
