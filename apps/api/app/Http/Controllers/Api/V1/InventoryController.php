<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreStockEntryRequest;
use App\Services\InventoryService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use InvalidArgumentException;

class InventoryController extends Controller
{
    public function __construct(
        private readonly InventoryService $inventoryService,
    ) {}

    public function storeEntry(StoreStockEntryRequest $request): JsonResponse
    {
        try {
            $data = $request->validated();
            $entry = $this->inventoryService->registerEntry(
                productId: (int) $data['product_id'],
                quantity: (int) $data['quantity'],
                reference: $data['reference'] ?? null,
                notes: $data['notes'] ?? null,
            );

            return ApiResponse::success($entry, 201);
        } catch (InvalidArgumentException $e) {
            return ApiResponse::error($e->getMessage(), 422);
        }
    }
}
