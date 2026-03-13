export interface Brand {
  id: string;
  name: string;
  slug: string;
  logo_url?: string;
  description?: string;
  country?: string;
  created_at: string;
}

export interface OlfactoryFamily {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
}

export interface Note {
  id: string;
  name: string;
  slug: string;
  category?: "top" | "heart" | "base" | "general";
  description?: string;
}

export interface Occasion {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  brand_id?: string;
  family_id?: string;
  description?: string;
  short_description?: string;
  gender: "male" | "female" | "unisex";
  price: number;
  compare_at_price?: number;
  cost_price?: number;
  stock: number;
  sku?: string;
  weight_g?: number;
  volume_ml?: number;
  concentration?: string;
  image_url?: string;
  images?: string[];
  is_active: boolean;
  is_featured: boolean;
  fragrantica_url?: string;
  created_at: string;
  updated_at: string;
  // From view
  brand_name?: string;
  brand_slug?: string;
  family_name?: string;
  family_slug?: string;
  avg_rating?: number;
  review_count?: number;
  // Joined
  brands?: Brand;
  olfactory_families?: OlfactoryFamily;
  product_notes?: { notes: Note; position: string }[];
  product_occasions?: { occasions: Occasion }[];
}

export interface CartItem {
  id: string;
  product_id: string;
  name: string;
  brand: string;
  price: number;
  image_url?: string;
  quantity: number;
  slug: string;
  stock: number;
}

export interface Cart {
  items: CartItem[];
}

export interface Order {
  id: string;
  user_id?: string;
  status: "pending" | "paid" | "processing" | "shipped" | "delivered" | "cancelled" | "refunded";
  payment_method?: "stripe" | "mercadopago" | "pix";
  payment_status?: string;
  payment_id?: string;
  subtotal: number;
  shipping_cost: number;
  discount: number;
  total: number;
  coupon_code?: string;
  shipping_address?: Address;
  shipping_method?: string;
  tracking_code?: string;
  notes?: string;
  customer_email?: string;
  customer_name?: string;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id?: string;
  product_name: string;
  product_image?: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export interface Address {
  id?: string;
  user_id?: string;
  label?: string;
  full_name?: string;
  street?: string;
  number?: string;
  complement?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
  zip_code?: string;
  country?: string;
  is_default?: boolean;
}

export interface Review {
  id: string;
  product_id: string;
  user_id?: string;
  rating: number;
  title?: string;
  body?: string;
  is_approved: boolean;
  created_at: string;
  profiles?: { full_name: string };
}

export interface User {
  id: string;
  email: string;
  role: "customer" | "editor" | "admin";
  full_name?: string;
  avatar_url?: string;
  phone?: string;
}

export interface ShippingOption {
  id: string;
  name: string;
  price: number;
  days: number;
  code: string;
}

export interface FilterState {
  gender?: string;
  brand?: string[];
  family?: string[];
  note?: string[];
  occasion?: string[];
  priceMin?: number;
  priceMax?: number;
  onSale?: boolean;
  featured?: boolean;
  sort?: string;
}
