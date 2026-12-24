<?php

namespace App\Models;

use App\Enums\DocumentType;
use App\Models\Concerns\HasDocument;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property int $user_id
 * @property string $name
 * @property DocumentType|null $document_type
 * @property string|null $document_number
 * @property string|null $phone
 * @property string|null $email
 * @property string|null $address
 * @property string|null $city
 */
class Client extends Model
{
    use HasDocument;

    protected $fillable = ['name', 'document_type', 'document_number', 'phone', 'email', 'address', 'city'];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'document_type' => DocumentType::class,
        ];
    }

    /** @return HasMany<Quote, $this> */
    public function quotes(): HasMany
    {
        return $this->hasMany(Quote::class);
    }
}
