<?php

namespace App\Models;

use App\Enums\QuoteEventType;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $quote_id
 * @property QuoteEventType $type
 * @property string|null $detail
 * @property CarbonImmutable $created_at
 */
class QuoteEvent extends Model
{
    // Solo tiene fecha de creación: un evento no se modifica
    public const UPDATED_AT = null;

    protected $fillable = ['type', 'detail'];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'type' => QuoteEventType::class,
            'created_at' => 'datetime',
        ];
    }

    /** @return BelongsTo<Quote, $this> */
    public function quote(): BelongsTo
    {
        return $this->belongsTo(Quote::class);
    }
}
