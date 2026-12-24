<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class QuoteItem extends Model
{
    protected $fillable = ['description', 'quantity', 'unit_price', 'tax_rate'];

    /** @return BelongsTo<Quote, $this> */
    public function quote(): BelongsTo
    {
        return $this->belongsTo(Quote::class);
    }

    /** Subtotal con impuesto, redondeado a centavos */
    public function lineTotal(): float
    {
        return round($this->quantity * $this->unit_price * (1 + $this->tax_rate / 100), 2);
    }
}
