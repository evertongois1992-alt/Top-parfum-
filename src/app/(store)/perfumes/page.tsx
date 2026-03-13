import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { Product } from "@/types";
import ProductFilters from "@/components/product/ProductFilters";
import SortSelector from "@/components/product/SortSelector";
import { Star } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Todos os Perfumes",
  description: "Explore nossa coleção completa de perfumes premium, importados e nacionais.",
};

interface PageProps {
  searchParams: Promise<{
    gender?: string;
    brand?: string | string[];
    family?: string | string[];
    note?: string | string[];
    occasion?: string | string[];
    priceMin?: string;
    priceMax?: string;
    sale?: string;
    featured?: string;
    sort?: string;
    page?: string;
  }>;
}

function toArray(val: string | string[] | undefined): string[] {
  if (!val) return [];
  return Array.isArray(val) ? val : [val];
}

async function getProducts(filters: Record<string, string | string[] | undefined>) {
  const supabase = await createClient();

  let query = supabase
    .from("products_with_rating")
    .select("*", { count: "exact" });

  if (filters.gender) query = query.eq("gender", filters.gender);
  if (filters.priceMin) query = query.gte("price", Number(filters.priceMin));
  if (filters.priceMax) query = query.lte("price", Number(filters.priceMax));
  if (filters.featured === "true") query = query.eq("is_featured", true);
  if (filters.sale === "true") query = query.not("compare_at_price", "is", null);

  const sortMap: Record<string, { column: string; ascending: boolean }> = {
    newest: { column: "created_at", ascending: false },
    price_asc: { column: "price", ascending: true },
    price_desc: { column: "price", ascending: false },
    name_asc: { column: "name", ascending: true },
    rating: { column: "avg_rating", ascending: false },
  };
  const sort = sortMap[String(filters.sort || "newest")] || sortMap.newest;
  query = query.order(sort.column, { ascending: sort.ascending });

  const page = Math.max(1, parseInt(String(filters.page || "1")));
  const pageSize = 24;
  query = query.range((page - 1) * pageSize, page * pageSize - 1);

  const { data, count } = await query;
  return { products: data || [], total: count || 0, page, pageSize };
}

async function getFilterData() {
  const supabase = await createClient();
  const [brandsRes, familiesRes, notesRes, occasionsRes] = await Promise.all([
    supabase.from("brands").select("*").order("name"),
    supabase.from("olfactory_families").select("*").order("name"),
    supabase.from("notes").select("*").order("name"),
    supabase.from("occasions").select("*").order("name"),
  ]);

  return {
    brands: brandsRes.data || [],
    families: familiesRes.data || [],
    notes: notesRes.data || [],
    occasions: occasionsRes.data || [],
  };
}

function ProductCard({ product }: { product: Product }) {
  const discount = product.compare_at_price
    ? Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
    : 0;

  return (
    <Link href={`/produto/${product.slug}`} className="product-card group block">
      <div className="relative aspect-square bg-[#111] overflow-hidden">
        {product.image_url ? (
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            className="object-contain p-4 group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl">🧴</div>
        )}
        {discount > 0 && (
          <span className="absolute top-2 left-2 badge-gold">-{discount}%</span>
        )}
      </div>
      <div className="p-3">
        <p className="text-xs text-yellow-400 font-medium mb-0.5 uppercase tracking-wide truncate">
          {product.brand_name}
        </p>
        <h3 className="text-sm font-medium text-gray-100 mb-1.5 line-clamp-2 leading-tight">
          {product.name}
        </h3>
        {(product.avg_rating ?? 0) > 0 && (
          <div className="flex items-center gap-1 mb-1.5">
            <Star size={11} className="text-yellow-400 fill-yellow-400" />
            <span className="text-xs text-gray-400">
              {Number(product.avg_rating).toFixed(1)} ({product.review_count})
            </span>
          </div>
        )}
        <div className="flex items-center gap-2">
          <span className="text-base font-bold text-yellow-400">
            R$ {product.price.toFixed(2).replace(".", ",")}
          </span>
          {product.compare_at_price && (
            <span className="text-xs text-gray-500 line-through">
              R$ {product.compare_at_price.toFixed(2).replace(".", ",")}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

export default async function PerfumesPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const filters = {
    ...params,
    brand: toArray(params.brand),
    family: toArray(params.family),
    note: toArray(params.note),
    occasion: toArray(params.occasion),
  };

  const [{ products, total, page, pageSize }, filterData] = await Promise.all([
    getProducts(filters),
    getFilterData(),
  ]);

  const totalPages = Math.ceil(total / pageSize);

  function buildPageUrl(p: number) {
    const sp = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (Array.isArray(v)) v.forEach((item) => sp.append(k, item));
      else if (v) sp.set(k, v);
    });
    sp.set("page", String(p));
    return `/perfumes?${sp.toString()}`;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-serif font-bold text-white mb-1">Perfumes</h1>
        <p className="text-sm text-gray-400">{total} produtos encontrados</p>
      </div>

      <div className="flex gap-8">
        {/* Filters sidebar */}
        <aside className="w-56 shrink-0">
          <Suspense fallback={null}>
            <ProductFilters
              brands={filterData.brands}
              families={filterData.families}
              notes={filterData.notes}
              occasions={filterData.occasions}
            />
          </Suspense>
        </aside>

        {/* Products */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-400">{total} resultados</p>
            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-400">Ordenar:</label>
              <Suspense fallback={null}>
                <SortSelector />
              </Suspense>
            </div>
          </div>

          {products.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-4xl mb-4">🔍</p>
              <p className="text-gray-400">Nenhum perfume encontrado com esses filtros.</p>
              <Link href="/perfumes" className="btn-outline-gold mt-4 inline-flex">
                Limpar filtros
              </Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {products.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-10">
                  {page > 1 && (
                    <Link href={buildPageUrl(page - 1)} className="btn-outline-gold px-3 py-1.5 text-sm">
                      Anterior
                    </Link>
                  )}
                  {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => i + 1).map((p) => (
                    <Link
                      key={p}
                      href={buildPageUrl(p)}
                      className={`px-3 py-1.5 rounded text-sm border transition-colors ${
                        p === page
                          ? "bg-yellow-400 text-black border-yellow-400 font-semibold"
                          : "border-[#2a2a2a] text-gray-400 hover:border-yellow-400"
                      }`}
                    >
                      {p}
                    </Link>
                  ))}
                  {page < totalPages && (
                    <Link href={buildPageUrl(page + 1)} className="btn-outline-gold px-3 py-1.5 text-sm">
                      Próxima
                    </Link>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
