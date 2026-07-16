<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreSaleRequest;
use App\Models\Sale;
use App\Services\SaleService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use InvalidArgumentException;

class SaleController extends Controller
{
    public function __construct(
        private readonly SaleService $saleService,
    ) {}

    public function index(Request $request): JsonResponse
    {
        $sales = Sale::query()
            ->with(['items.product'])
            ->orderByDesc('created_at')
            ->paginate((int) $request->query('per_page', 15));

        return ApiResponse::success($sales);
    }

    public function store(StoreSaleRequest $request): JsonResponse
    {
        try {
            $sale = $this->saleService->create(
                items: $request->validated('items'),
                userId: Auth::guard('api')->id(),
            );

            return ApiResponse::success($sale, 201);
        } catch (InvalidArgumentException $e) {
            return ApiResponse::error($e->getMessage(), 422);
        }
    }

    public function show(Sale $sale): JsonResponse
    {
        return ApiResponse::success($sale->load(['items.product', 'user']));
    }
}
