<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\User;
use App\Services\ProductService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SaleFlowTest extends TestCase
{
    use RefreshDatabase;

    private function authHeaders(User $user): array
    {
        $token = auth('api')->login($user);

        return ['Authorization' => 'Bearer '.$token];
    }

    public function test_sale_discounts_stock_and_creates_kardex(): void
    {
        $user = User::factory()->create();
        $product = app(ProductService::class)->create([
            'name' => 'Malbec Test',
            'brand' => 'Test Brand',
            'type' => 'Tinto',
            'presentation' => '750ml',
            'sale_price' => 50,
            'stock' => 10,
        ]);

        $response = $this->withHeaders($this->authHeaders($user))->postJson('/api/v1/sales', [
            'items' => [
                ['product_id' => $product->id, 'quantity' => 3],
            ],
        ]);

        $response->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.total', '150.00')
            ->assertJsonPath('data.items_count', 3);

        $this->assertDatabaseHas('products', [
            'id' => $product->id,
            'stock' => 7,
        ]);

        $this->assertDatabaseHas('kardex_movements', [
            'product_id' => $product->id,
            'movement_type' => 'SALIDA',
            'quantity' => 3,
            'stock_before' => 10,
            'stock_after' => 7,
        ]);
    }

    public function test_sale_rejects_insufficient_stock(): void
    {
        $user = User::factory()->create();
        $product = app(ProductService::class)->create([
            'name' => 'Cabernet Test',
            'brand' => 'Test Brand',
            'type' => 'Tinto',
            'presentation' => '750ml',
            'sale_price' => 40,
            'stock' => 2,
        ]);

        $response = $this->withHeaders($this->authHeaders($user))->postJson('/api/v1/sales', [
            'items' => [
                ['product_id' => $product->id, 'quantity' => 5],
            ],
        ]);

        $response->assertStatus(422)
            ->assertJsonPath('success', false);

        $this->assertDatabaseHas('products', [
            'id' => $product->id,
            'stock' => 2,
        ]);
    }

    public function test_stock_entry_increases_inventory_and_kardex(): void
    {
        $user = User::factory()->create();
        $product = Product::create([
            'name' => 'Rosé Test',
            'brand' => 'Test Brand',
            'type' => 'Rosado',
            'presentation' => '750ml',
            'sale_price' => 35,
            'stock' => 5,
        ]);

        $response = $this->withHeaders($this->authHeaders($user))->postJson('/api/v1/inventory/entries', [
            'product_id' => $product->id,
            'quantity' => 4,
            'reference' => 'OC-TEST',
        ]);

        $response->assertCreated()->assertJsonPath('success', true);

        $this->assertDatabaseHas('products', [
            'id' => $product->id,
            'stock' => 9,
        ]);

        $this->assertDatabaseHas('kardex_movements', [
            'product_id' => $product->id,
            'movement_type' => 'INGRESO',
            'quantity' => 4,
            'stock_before' => 5,
            'stock_after' => 9,
        ]);
    }
}
