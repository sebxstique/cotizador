<?php

namespace App\Console\Commands;

use App\Enums\QuoteStatus;
use App\Models\Quote;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Date;

#[Signature('quotes:alerts')]
#[Description('Avisa de cotizaciones que vencen mañana o que el cliente vio y no ha respondido')]
class SendQuoteAlerts extends Command
{
    /** Días sin respuesta tras verla antes de sugerir un seguimiento */
    private const STALE_DAYS = 3;

    public function handle(): int
    {
        $waiting = [QuoteStatus::Sent, QuoteStatus::Viewed];

        $expiring = Quote::with('client', 'user')
            ->whereIn('status', $waiting)
            ->whereDate('valid_until', Date::tomorrow())
            ->get();

        foreach ($expiring as $quote) {
            $quote->notifyOwner('expiring', "La cotización No. {$quote->number} para {$quote->client->name} vence mañana.");
        }

        // Exactamente N días: así cada cotización recibe esta alerta una sola vez
        $stale = Quote::with('client', 'user')
            ->where('status', QuoteStatus::Viewed)
            ->whereDate('viewed_at', Date::today()->subDays(self::STALE_DAYS))
            ->get();

        foreach ($stale as $quote) {
            $quote->notifyOwner('stale', "{$quote->client->name} vio la cotización No. {$quote->number} hace ".self::STALE_DAYS.' días y no ha respondido. Buen momento para escribirle.');
        }

        $this->info("Alertas enviadas: {$expiring->count()} por vencer, {$stale->count()} sin respuesta.");

        return self::SUCCESS;
    }
}
