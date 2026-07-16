<?php

namespace App\Services;

use App\Enums\MovementType;
use App\Models\Product;
use App\Models\StockEntry;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

class InventoryService
{
    public function __construct(
        private readonly KardexService $kardexService,
    ) {}

    public function registerEntry(int $productId, int $quantity, ?string $reference = null, ?string $notes = null): StockEntry
    {
        if ($quantity < 1) {
            throw new InvalidArgumentException('La cantidad de ingreso debe ser mayor a cero.');
        }

        return DB::transaction(function () use ($productId, $quantity, $reference, $notes) {
            /** @var Product $product */
            $product = Product::query()->lockForUpdate()->findOrFail($productId);

            $stockBefore = $product->stock;
            $stockAfter = $stockBefore + $quantity;

            $entry = StockEntry::create([
                'product_id' => $product->id,
                'quantity' => $quantity,
                'reference' => $reference,
                'notes' => $notes,
            ]);

            $product->update(['stock' => $stockAfter]);

            $this->kardexService->record(
                product: $product,
                type: MovementType::Entry,
                quantity: $quantity,
                stockBefore: $stockBefore,
                stockAfter: $stockAfter,
                reference: $entry,
                referenceLabel: $reference ?? 'ING-'.$entry->id,
            );

            return $entry->load('product');
        });
    }
}
