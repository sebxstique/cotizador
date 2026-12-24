<?php

namespace App\Models;

use Database\Factories\BusinessFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

class Business extends Model
{
    /** @use HasFactory<BusinessFactory> */
    use HasFactory;

    protected $fillable = ['name', 'tax_id', 'phone', 'address'];

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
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
