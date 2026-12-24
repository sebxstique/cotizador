<?php

namespace App\Models;

use App\Enums\DocumentType;
use App\Enums\TaxRegime;
use App\Models\Concerns\HasDocument;
use Database\Factories\BusinessFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

/**
 * @property int $id
 * @property int $user_id
 * @property string $name
 * @property DocumentType $document_type
 * @property string|null $document_number
 * @property TaxRegime $tax_regime
 * @property string|null $phone
 * @property string|null $email
 * @property string|null $address
 * @property string|null $city
 * @property string|null $logo_path
 * @property string|null $bank_name
 * @property string|null $bank_account_type
 * @property string|null $bank_account_number
 * @property string|null $payment_notes
 * @property string|null $default_terms
 */
class Business extends Model
{
    /** @use HasFactory<BusinessFactory> */
    use HasDocument, HasFactory;

    protected $fillable = [
        'name', 'document_type', 'document_number', 'tax_regime',
        'phone', 'email', 'address', 'city',
        'bank_name', 'bank_account_type', 'bank_account_number', 'payment_notes',
        'default_terms',
    ];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'document_type' => DocumentType::class,
            'tax_regime' => TaxRegime::class,
        ];
    }

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function hasPaymentInfo(): bool
    {
        return $this->bank_account_number !== null || $this->payment_notes !== null;
    }

    /** Logo como data URI para incrustarlo en el PDF */
    public function logoDataUri(): ?string
    {
        if (! $this->logo_path || ! Storage::exists($this->logo_path)) {
            return null;
        }

        $mime = Storage::mimeType($this->logo_path);

        return "data:{$mime};base64,".base64_encode((string) Storage::get($this->logo_path));
    }
}
