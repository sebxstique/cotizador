// Misma lógica que App\Support\Nit en PHP

const WEIGHTS = [3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67, 71];

export function nitCheckDigit(number: string): number | null {
    const digits = number.split('-')[0].replace(/\D/g, '');

    if (digits.length < 5 || digits.length > 15) {
        return null;
    }

    const sum = digits
        .split('')
        .reverse()
        .reduce((total, digit, i) => total + Number(digit) * WEIGHTS[i], 0);
    const remainder = sum % 11;

    return remainder > 1 ? 11 - remainder : remainder;
}

export const documentTypes = [
    { value: 'nit', label: 'NIT' },
    { value: 'cc', label: 'Cédula de ciudadanía' },
    { value: 'ce', label: 'Cédula de extranjería' },
    { value: 'passport', label: 'Pasaporte' },
] as const;
