<?php

namespace App\Models;

use App\Enums\TaxType;
use Database\Factories\ProductFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Producto o servicio que el negocio cotiza con frecuencia
 *
 * @property int $id
 * @property int $user_id
 * @property string $name
 * @property float $unit_price
 * @property TaxType $tax_type
 * @property float $tax_rate
 */
class Product extends Model
{
    /** @use HasFactory<ProductFactory> */
    use HasFactory;

    protected $fillable = ['name', 'unit_price', 'tax_type', 'tax_rate'];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'tax_type' => TaxType::class,
        ];
    }

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
