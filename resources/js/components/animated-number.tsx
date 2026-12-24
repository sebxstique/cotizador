import { animate, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';

// Cuenta desde 0 hasta el valor al aparecer
export function AnimatedNumber({
    value,
    format,
}: {
    value: number;
    format: (value: number) => string;
}) {
    const reduceMotion = useReducedMotion();
    const [display, setDisplay] = useState(reduceMotion ? value : 0);

    useEffect(() => {
        if (reduceMotion) {
            setDisplay(value);

            return;
        }

        const controls = animate(0, value, {
            duration: 0.9,
            ease: 'easeOut',
            onUpdate: setDisplay,
        });

        return () => controls.stop();
    }, [value, reduceMotion]);

    return <>{format(display)}</>;
}
