<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreProductRequest;
use App\Http\Requests\UpdateProductRequest;
use App\Models\Product;
use App\Services\ProductService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function __construct(
        private readonly ProductService $productService,
    ) {}

    public function index(Request $request): JsonResponse
    {
        $query = Product::query()->orderBy('name');

        if ($search = $request->query('search')) {
            $term = '%'.mb_strtolower($search).'%';
            $query->where(function ($builder) use ($term) {
                $builder->whereRaw('LOWER(name) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(brand) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(type) LIKE ?', [$term]);
            });
        }

        return ApiResponse::success($query->paginate((int) $request->query('per_page', 15)));
    }

    public function store(StoreProductRequest $request): JsonResponse
    {
        $product = $this->productService->create($request->validated());

        return ApiResponse::success($product, 201);
    }

    public function show(Product $product): JsonResponse
    {
        return ApiResponse::success($product);
    }

    public function update(UpdateProductRequest $request, Product $product): JsonResponse
    {
        $product = $this->productService->update($product, $request->validated());

        return ApiResponse::success($product);
    }

    public function destroy(Product $product): JsonResponse
    {
        $product->delete();

        return ApiResponse::success(['message' => 'Producto eliminado.']);
    }
}
