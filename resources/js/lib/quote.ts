// Misma fórmula que QuoteItem::lineTotal() y Quote::total() en PHP

type Item = {
    quantity: string | number;
    unit_price: string | number;
    tax_rate: string | number;
};

const roundCents = (value: number) =>
    Math.round((value + Number.EPSILON) * 100) / 100;

export function lineTotal(item: Item): number {
    return roundCents(
        Number(item.quantity) *
            Number(item.unit_price) *
            (1 + Number(item.tax_rate) / 100),
    );
}

export function quoteSubtotal(items: Item[]): number {
    return roundCents(
        items.reduce(
            (sum, item) =>
                sum +
                roundCents(Number(item.quantity) * Number(item.unit_price)),
            0,
        ),
    );
}

export function quoteTotal(items: Item[]): number {
    return roundCents(items.reduce((sum, item) => sum + lineTotal(item), 0));
}
