<?php

namespace App\Http\Controllers;

use App\Enums\QuoteStatus;
use App\Models\Quote;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Date;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();
        $quotes = $user->quotes()->with('client', 'items')->latest()->get();
        $thisMonth = $quotes->filter(fn (Quote $quote) => $quote->created_at?->isCurrentMonth() === true);

        // Cerradas: el cliente respondió o venció
        $closed = $quotes->filter(fn (Quote $quote) => in_array(
            $quote->currentStatus(),
            [QuoteStatus::Accepted, QuoteStatus::Rejected, QuoteStatus::Expired],
        ));
        $accepted = $quotes->filter(fn (Quote $quote) => $quote->status === QuoteStatus::Accepted);
        $waiting = $quotes->filter(fn (Quote $quote) => in_array(
            $quote->currentStatus(),
            [QuoteStatus::Sent, QuoteStatus::Viewed],
        ));
        $drafts = $quotes->filter(fn (Quote $quote) => $quote->status === QuoteStatus::Draft);

        return Inertia::render('dashboard', [
            'onboarding' => [
                'business' => $user->business()->exists(),
                'client' => $user->clients()->exists(),
                'quote' => $quotes->isNotEmpty(),
                'sent' => $quotes->contains(fn (Quote $quote) => $quote->status !== QuoteStatus::Draft),
            ],
            'stats' => [
                'quoted_month' => $this->sum($thisMonth),
                'quotes_month' => $thisMonth->count(),
                'accepted_month' => $this->sum($thisMonth->intersectByKeys($accepted)),
                'acceptance_rate' => $closed->isEmpty() ? null : round($accepted->count() / $closed->count() * 100),
                'waiting_count' => $waiting->count(),
                'waiting_total' => $this->sum($waiting),
            ],
            'months' => $this->months($quotes),
            'waiting' => $waiting->sortBy('created_at')->take(5)->map($this->summary(...))->values(),
            'drafts' => $drafts->take(3)->map($this->summary(...))->values(),
            'recent' => $quotes->take(5)->map($this->summary(...))->values(),
        ]);
    }

    /** @param Collection<int, Quote> $quotes */
    private function sum(Collection $quotes): float
    {
        return round($quotes->sum(fn (Quote $quote) => $quote->total()), 2);
    }

    /**
     * Cotizado y aceptado de los últimos 6 meses, por mes de creación
     *
     * @param  Collection<int, Quote>  $quotes
     * @return list<array{label: string, quoted: float, accepted: float}>
     */
    private function months(Collection $quotes): array
    {
        $months = [];

        for ($i = 5; $i >= 0; $i--) {
            $month = Date::now()->startOfMonth()->subMonths($i);
            $inMonth = $quotes->filter(fn (Quote $quote) => $quote->created_at?->isSameMonth($month) === true);

            $months[] = [
                'label' => ucfirst($month->translatedFormat('M')),
                'quoted' => $this->sum($inMonth),
                'accepted' => $this->sum($inMonth->filter(fn (Quote $quote) => $quote->status === QuoteStatus::Accepted)),
            ];
        }

        return $months;
    }

    /** @return array<string, mixed> */
    private function summary(Quote $quote): array
    {
        $status = $quote->currentStatus();

        return [
            'id' => $quote->id,
            'number' => $quote->number,
            'client' => $quote->client->name,
            'total' => $quote->total(),
            'status' => $status->value,
            'status_label' => $status->label(),
            'created' => $quote->created_at?->diffForHumans(),
        ];
    }
}
