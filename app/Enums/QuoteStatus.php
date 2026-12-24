<?php

namespace App\Enums;

enum QuoteStatus: string
{
    case Draft = 'draft';
    case Sent = 'sent';
    case Viewed = 'viewed';
    case Accepted = 'accepted';
    case Rejected = 'rejected';
    // No se guarda: se calcula con valid_until
    case Expired = 'expired';

    public function label(): string
    {
        return match ($this) {
            self::Draft => 'Borrador',
            self::Sent => 'Enviada',
            self::Viewed => 'Vista',
            self::Accepted => 'Aceptada',
            self::Rejected => 'Rechazada',
            self::Expired => 'Vencida',
        };
    }

    /** El cliente ya respondió: no se puede editar ni responder de nuevo */
    public function isFinal(): bool
    {
        return in_array($this, [self::Accepted, self::Rejected]);
    }
}
