export type User = {
  id: number;
  name: string;
  email: string;
};

export type Product = {
  id: number;
  name: string;
  brand: string;
  type: string;
  presentation: string;
  sale_price: string | number;
  stock: number;
  created_at?: string;
  updated_at?: string;
};

export type SaleItem = {
  id: number;
  product_id: number;
  quantity: number;
  unit_price: string | number;
  subtotal: string | number;
  product?: Product;
};

export type Sale = {
  id: number;
  sale_number: string;
  total: string | number;
  items_count: number;
  created_at: string;
  items?: SaleItem[];
};

export type KardexMovement = {
  id: number;
  product_id: number;
  movement_type: "AJUSTE_INICIAL" | "INGRESO" | "SALIDA";
  quantity: number;
  stock_before: number;
  stock_after: number;
  reference_type: string | null;
  reference_id: number | null;
  reference_label: string | null;
  created_at: string;
};

export type Paginated<T> = {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
};

export type ApiSuccess<T> = {
  success: true;
  data: T;
  error: null;
};

export type ApiError = {
  success: false;
  data: null;
  error: {
    message: string;
    details?: unknown;
  };
};
