<?php

namespace App\Notifications;

use App\Models\Quote;
use Illuminate\Notifications\Notification;

// Aviso en la campana del dueño: el cliente vio, aceptó o rechazó; o una alerta
class QuoteActivity extends Notification
{
    public function __construct(
        public Quote $quote,
        public string $kind,
        public string $message,
    ) {}

    /** @return array<int, string> */
    public function via(object $notifiable): array
    {
        return ['database'];
    }

    /** @return array<string, mixed> */
    public function toArray(object $notifiable): array
    {
        return [
            'kind' => $this->kind,
            'message' => $this->message,
            'quote_id' => $this->quote->id,
            'quote_number' => $this->quote->number,
        ];
    }
}
