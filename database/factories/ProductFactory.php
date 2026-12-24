<?php

namespace Database\Factories;

use App\Enums\TaxType;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Product>
 */
class ProductFactory extends Factory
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
            'name' => fake()->words(3, true),
            'unit_price' => fake()->numberBetween(10, 500) * 1000,
            'tax_type' => TaxType::Vat,
            'tax_rate' => 19,
        ];
    }
}
