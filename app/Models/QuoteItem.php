<?php

namespace App\Models;

use App\Enums\TaxType;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property string $description
 * @property float $quantity
 * @property float $unit_price
 * @property TaxType $tax_type
 * @property float $tax_rate
 */
class QuoteItem extends Model
{
    protected $fillable = ['description', 'quantity', 'unit_price', 'tax_type', 'tax_rate'];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'tax_type' => TaxType::class,
        ];
    }

    /** @return BelongsTo<Quote, $this> */
    public function quote(): BelongsTo
    {
        return $this->belongsTo(Quote::class);
    }

    /** Valor antes de impuestos */
    public function base(): float
    {
        return round($this->quantity * $this->unit_price, 2);
    }

    /** Subtotal con impuesto, redondeado a centavos */
    public function lineTotal(): float
    {
        return round($this->quantity * $this->unit_price * (1 + $this->tax_rate / 100), 2);
    }

    public function tax(): float
    {
        return round($this->lineTotal() - $this->base(), 2);
    }
}
