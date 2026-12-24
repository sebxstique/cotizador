import confetti from 'canvas-confetti';

const colors = ['#4f46e5', '#7c3aed', '#d946ef', '#10b981', '#facc15'];

// Confeti desde los dos lados de la pantalla; se omite si el usuario reduce el movimiento
export function celebrate(): void {
    const shared = {
        particleCount: 80,
        spread: 70,
        startVelocity: 45,
        colors,
        disableForReducedMotion: true,
    };

    void confetti({ ...shared, angle: 60, origin: { x: 0, y: 0.7 } });
    void confetti({ ...shared, angle: 120, origin: { x: 1, y: 0.7 } });
}
