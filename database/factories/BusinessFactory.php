<?php

namespace Database\Factories;

use App\Enums\DocumentType;
use App\Enums\TaxRegime;
use App\Models\Business;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Business>
 */
class BusinessFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'name' => fake()->company(),
            'document_type' => DocumentType::Nit,
            'document_number' => fake()->numerify('#########'),
            'tax_regime' => TaxRegime::Responsible,
            'phone' => fake()->numerify('300#######'),
            'address' => fake()->streetAddress(),
        ];
    }
}
