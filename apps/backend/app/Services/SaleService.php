<?php

namespace App\Services;

use App\Enums\MovementType;
use App\Models\Product;
use App\Models\Sale;
use App\Models\SaleItem;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

class SaleService
{
    public function __construct(
        private readonly KardexService $kardexService,
    ) {}

    /**
     * @param  array<int, array{product_id: int, quantity: int}>  $items
     */
    public function create(array $items, ?int $userId = null): Sale
    {
        if ($items === []) {
            throw new InvalidArgumentException('La venta debe incluir al menos un producto.');
        }

        return DB::transaction(function () use ($items, $userId) {
            $normalized = $this->normalizeItems($items);
            $saleItemsData = [];
            $total = 0;
            $itemsCount = 0;

            foreach ($normalized as $productId => $quantity) {
                /** @var Product $product */
                $product = Product::query()->lockForUpdate()->findOrFail($productId);

                if ($product->stock < $quantity) {
                    throw new InvalidArgumentException(
                        "Stock insuficiente para '{$product->name}'. Disponible: {$product->stock}, solicitado: {$quantity}."
                    );
                }

                $unitPrice = (float) $product->sale_price;
                $subtotal = round($unitPrice * $quantity, 2);
                $stockBefore = $product->stock;
                $stockAfter = $stockBefore - $quantity;

                $saleItemsData[] = [
                    'product' => $product,
                    'quantity' => $quantity,
                    'unit_price' => $unitPrice,
                    'subtotal' => $subtotal,
                    'stock_before' => $stockBefore,
                    'stock_after' => $stockAfter,
                ];

                $total += $subtotal;
                $itemsCount += $quantity;
            }

            $sale = Sale::create([
                'sale_number' => $this->generateSaleNumber(),
                'total' => round($total, 2),
                'items_count' => $itemsCount,
                'user_id' => $userId,
            ]);

            foreach ($saleItemsData as $row) {
                /** @var Product $product */
                $product = $row['product'];

                SaleItem::create([
                    'sale_id' => $sale->id,
                    'product_id' => $product->id,
                    'quantity' => $row['quantity'],
                    'unit_price' => $row['unit_price'],
                    'subtotal' => $row['subtotal'],
                ]);

                $product->update(['stock' => $row['stock_after']]);

                $this->kardexService->record(
                    product: $product,
                    type: MovementType::Exit,
                    quantity: $row['quantity'],
                    stockBefore: $row['stock_before'],
                    stockAfter: $row['stock_after'],
                    reference: $sale,
                    referenceLabel: $sale->sale_number,
                );
            }

            return $sale->load(['items.product', 'user']);
        });
    }

    /**
     * @param  array<int, array{product_id: int, quantity: int}>  $items
     * @return array<int, int>
     */
    private function normalizeItems(array $items): array
    {
        $normalized = [];

        foreach ($items as $item) {
            $productId = (int) $item['product_id'];
            $quantity = (int) $item['quantity'];

            if ($quantity < 1) {
                throw new InvalidArgumentException('Cada ítem debe tener cantidad mayor a cero.');
            }

            $normalized[$productId] = ($normalized[$productId] ?? 0) + $quantity;
        }

        return $normalized;
    }

    private function generateSaleNumber(): string
    {
        return 'V-'.now()->format('YmdHis').'-'.strtoupper(bin2hex(random_bytes(2)));
    }
}
