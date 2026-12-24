<?php

namespace App\Models;

use App\Enums\QuoteStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Quote extends Model
{
    protected $fillable = ['client_id', 'status', 'valid_until'];

    protected static function booted(): void
    {
        // Consecutivo propio de cada usuario
        static::creating(function (Quote $quote) {
            $last = static::where('user_id', $quote->user_id)->max('number');
            $quote->number ??= is_int($last) && $last > 0 ? $last + 1 : 1;
        });
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'status' => QuoteStatus::class,
        ];
    }

    /** @return BelongsTo<Client, $this> */
    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    /** @return HasMany<QuoteItem, $this> */
    public function items(): HasMany
    {
        return $this->hasMany(QuoteItem::class);
    }

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** Suma de los subtotales de los ítems */
    public function total(): float
    {
        return round($this->items->sum(fn (QuoteItem $item) => $item->lineTotal()), 2);
    }
}
