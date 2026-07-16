<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\KardexMovement;
use App\Models\Product;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class KardexController extends Controller
{
    public function byProduct(Request $request, Product $product): JsonResponse
    {
        $movements = KardexMovement::query()
            ->where('product_id', $product->id)
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate((int) $request->query('per_page', 20));

        return ApiResponse::success([
            'product' => $product,
            'movements' => $movements,
        ]);
    }
}
