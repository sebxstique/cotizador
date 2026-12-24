<?php

namespace App\Enums;

// Lo que le pasa a una cotización, para su historial
enum QuoteEventType: string
{
    case Created = 'created';
    case Updated = 'updated';
    case Sent = 'sent';
    case Viewed = 'viewed';
    case FollowedUp = 'followed_up';
    case Accepted = 'accepted';
    case Rejected = 'rejected';

    public function label(): string
    {
        return match ($this) {
            self::Created => 'Creada',
            self::Updated => 'Editada',
            self::Sent => 'Enviada al cliente',
            self::Viewed => 'El cliente la abrió',
            self::FollowedUp => 'Seguimiento por WhatsApp',
            self::Accepted => 'Aceptada',
            self::Rejected => 'Rechazada',
        };
    }
}
