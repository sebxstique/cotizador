<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class QuoteItem extends Model
{
    protected $fillable = ['description', 'quantity', 'unit_price', 'tax_rate'];

    public function quote()
    {
        return $this->belongsTo(Quote::class);
    }
}