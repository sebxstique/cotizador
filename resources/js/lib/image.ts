// Reduce una imagen en el navegador antes de subirla.
// Un logo no necesita más de 600 px y así no choca con el límite de subida de PHP.

const MAX_SIZE = 600;

export async function shrinkImage(file: File): Promise<File> {
    if (!file.type.startsWith('image/')) {
        throw new Error('El archivo no es una imagen.');
    }

    const bitmap = await createImageBitmap(file).catch(() => {
        throw new Error('No pudimos leer la imagen. Prueba con un PNG o JPG.');
    });

    const scale = Math.min(1, MAX_SIZE / Math.max(bitmap.width, bitmap.height));

    // Ya es pequeña y en un formato válido: se sube tal cual
    if (
        scale === 1 &&
        ['image/png', 'image/jpeg'].includes(file.type) &&
        file.size <= 300 * 1024
    ) {
        bitmap.close();

        return file;
    }
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas
        .getContext('2d')
        ?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    // JPG se queda en JPG; el resto pasa a PNG para conservar la transparencia
    const toBlob = (type: string) =>
        new Promise<Blob | null>((resolve) =>
            canvas.toBlob(resolve, type, 0.85),
        );
    let isJpeg = file.type === 'image/jpeg';
    let blob = await toBlob(isJpeg ? 'image/jpeg' : 'image/png');

    // Una foto en PNG puede seguir pesando mucho: pasa a JPG
    if (blob && !isJpeg && blob.size > 900 * 1024) {
        isJpeg = true;
        blob = await toBlob('image/jpeg');
    }

    const type = isJpeg ? 'image/jpeg' : 'image/png';

    if (!blob) {
        throw new Error('No pudimos procesar la imagen.');
    }

    const name = file.name.replace(/\.[^.]+$/, '') + (isJpeg ? '.jpg' : '.png');

    return new File([blob], name, { type });
}

export function formatBytes(bytes: number): string {
    return bytes < 1024 * 1024
        ? `${Math.round(bytes / 1024)} KB`
        : `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} MB`;
}
