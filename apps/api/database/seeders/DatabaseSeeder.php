<?php

namespace Database\Seeders;

use App\Models\User;
use App\Services\InventoryService;
use App\Services\ProductService;
use App\Services\SaleService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::query()->updateOrCreate(
            ['email' => 'admin@karvino.test'],
            [
                'name' => 'Administrador Karvino',
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
            ]
        );

        $productService = app(ProductService::class);
        $inventoryService = app(InventoryService::class);
        $saleService = app(SaleService::class);

        $wines = [
            [
                'name' => 'Malbec Reserva',
                'brand' => 'Catena Zapata',
                'type' => 'Tinto',
                'presentation' => '750ml',
                'sale_price' => 89.90,
                'stock' => 40,
            ],
            [
                'name' => 'Chardonnay Estate',
                'brand' => 'Concha y Toro',
                'type' => 'Blanco',
                'presentation' => '750ml',
                'sale_price' => 54.50,
                'stock' => 30,
            ],
            [
                'name' => 'Cabernet Sauvignon',
                'brand' => 'Santa Rita',
                'type' => 'Tinto',
                'presentation' => '750ml',
                'sale_price' => 62.00,
                'stock' => 25,
            ],
            [
                'name' => 'Rosé Provence',
                'brand' => 'Tabalí',
                'type' => 'Rosado',
                'presentation' => '750ml',
                'sale_price' => 48.00,
                'stock' => 20,
            ],
            [
                'name' => 'Espumante Brut',
                'brand' => 'Valdivieso',
                'type' => 'Espumante',
                'presentation' => '750ml',
                'sale_price' => 71.00,
                'stock' => 15,
            ],
        ];

        $products = collect($wines)->map(fn (array $wine) => $productService->create($wine));

        $inventoryService->registerEntry(
            productId: $products[0]->id,
            quantity: 10,
            reference: 'OC-1001',
            notes: 'Reposición semanal'
        );

        $inventoryService->registerEntry(
            productId: $products[1]->id,
            quantity: 5,
            reference: 'OC-1002',
            notes: 'Ingreso de proveedor'
        );

        $saleService->create([
            ['product_id' => $products[0]->id, 'quantity' => 2],
            ['product_id' => $products[1]->id, 'quantity' => 1],
        ], $user->id);

        $saleService->create([
            ['product_id' => $products[2]->id, 'quantity' => 3],
            ['product_id' => $products[3]->id, 'quantity' => 2],
        ], $user->id);
    }
}
