<?php

namespace App\Services;

use App\Enums\MovementType;
use App\Models\Product;
use Illuminate\Support\Facades\DB;

class ProductService
{
    public function __construct(
        private readonly KardexService $kardexService,
    ) {}

    /**
     * @param  array{name: string, brand: string, type: string, presentation: string, sale_price: float|int|string, stock: int}  $data
     */
    public function create(array $data): Product
    {
        return DB::transaction(function () use ($data) {
            $initialStock = (int) ($data['stock'] ?? 0);

            $product = Product::create([
                'name' => $data['name'],
                'brand' => $data['brand'],
                'type' => $data['type'],
                'presentation' => $data['presentation'],
                'sale_price' => $data['sale_price'],
                'stock' => $initialStock,
            ]);

            if ($initialStock > 0) {
                $this->kardexService->record(
                    product: $product,
                    type: MovementType::Initial,
                    quantity: $initialStock,
                    stockBefore: 0,
                    stockAfter: $initialStock,
                    reference: $product,
                    referenceLabel: 'STOCK_INICIAL',
                );
            }

            return $product;
        });
    }

    /**
     * @param  array{name?: string, brand?: string, type?: string, presentation?: string, sale_price?: float|int|string}  $data
     */
    public function update(Product $product, array $data): Product
    {
        $product->update(collect($data)->only([
            'name',
            'brand',
            'type',
            'presentation',
            'sale_price',
        ])->all());

        return $product->fresh();
    }
}
