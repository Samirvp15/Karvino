<?php

namespace App\Services;

use App\Enums\MovementType;
use App\Models\KardexMovement;
use App\Models\Product;
use Illuminate\Database\Eloquent\Model;

class KardexService
{
    public function record(
        Product $product,
        MovementType $type,
        int $quantity,
        int $stockBefore,
        int $stockAfter,
        ?Model $reference = null,
        ?string $referenceLabel = null,
    ): KardexMovement {
        return KardexMovement::create([
            'product_id' => $product->id,
            'movement_type' => $type,
            'quantity' => $quantity,
            'stock_before' => $stockBefore,
            'stock_after' => $stockAfter,
            'reference_type' => $reference?->getMorphClass(),
            'reference_id' => $reference?->getKey(),
            'reference_label' => $referenceLabel,
        ]);
    }
}
