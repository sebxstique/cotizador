// Misma fórmula que QuoteItem y Quote::breakdown() en PHP

type Item = {
    quantity: string | number;
    unit_price: string | number;
    discount_rate?: string | number;
    tax_rate: string | number;
    tax_type?: string;
};

export type Withholdings = {
    income: string | number;
    vat: string | number;
    ica: string | number;
};

export type Breakdown = {
    gross: number;
    discount: number;
    subtotal: number;
    vat: number;
    consumption: number;
    total: number;
    withholding_income: number;
    withholding_vat: number;
    withholding_ica: number;
    net: number;
};

// Opciones de impuesto por ítem (tipo:tarifa)
export const taxOptions = [
    { value: 'iva:19', label: 'IVA 19%' },
    { value: 'iva:5', label: 'IVA 5%' },
    { value: 'exempt:0', label: 'Exento (0%)' },
    { value: 'excluded:0', label: 'Excluido de IVA' },
    { value: 'inc:8', label: 'Impuesto al consumo 8%' },
];

const roundCents = (value: number) =>
    Math.round((value + Number.EPSILON) * 100) / 100;

const discountFactor = (item: Item) =>
    1 - Number(item.discount_rate ?? 0) / 100;

// Valor antes de descuento
const gross = (item: Item) =>
    roundCents(Number(item.quantity) * Number(item.unit_price));

// Base gravable: con descuento y antes de impuestos
const base = (item: Item) =>
    roundCents(
        Number(item.quantity) * Number(item.unit_price) * discountFactor(item),
    );

export function lineTotal(item: Item): number {
    return roundCents(
        Number(item.quantity) *
            Number(item.unit_price) *
            discountFactor(item) *
            (1 + Number(item.tax_rate) / 100),
    );
}

export function quoteSubtotal(items: Item[]): number {
    return roundCents(items.reduce((sum, item) => sum + base(item), 0));
}

export function quoteTotal(items: Item[]): number {
    return roundCents(items.reduce((sum, item) => sum + lineTotal(item), 0));
}

export function quoteBreakdown(
    items: Item[],
    withholdings: Withholdings,
): Breakdown {
    const subtotal = quoteSubtotal(items);
    const taxOf = (type: string) =>
        roundCents(
            items
                .filter((item) => (item.tax_type ?? 'iva') === type)
                .reduce((sum, item) => sum + lineTotal(item) - base(item), 0),
        );
    const vat = taxOf('iva');
    const total = quoteTotal(items);

    // Retefuente y ReteICA sobre la base; ReteIVA sobre el IVA
    const income = roundCents((subtotal * Number(withholdings.income)) / 100);
    const vatWithheld = roundCents((vat * Number(withholdings.vat)) / 100);
    const ica = roundCents((subtotal * Number(withholdings.ica)) / 100);

    const grossTotal = roundCents(
        items.reduce((sum, item) => sum + gross(item), 0),
    );

    return {
        gross: grossTotal,
        discount: roundCents(grossTotal - subtotal),
        subtotal,
        vat,
        consumption: taxOf('inc'),
        total,
        withholding_income: income,
        withholding_vat: vatWithheld,
        withholding_ica: ica,
        net: roundCents(total - income - vatWithheld - ica),
    };
}
