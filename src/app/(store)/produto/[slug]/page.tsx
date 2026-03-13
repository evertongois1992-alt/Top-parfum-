import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import AddToCartButton from "@/components/product/AddToCartButton";
import ProductSchema from "@/components/seo/ProductSchema";
import { Star, ChevronRight } from "lucide-react";
import type { Metadata } from "next";

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function getProduct(slug: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("products_with_rating")
    .select("*")
    .eq("slug", slug)
    .single();
  return data;
}

async function getProductNotes(productId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("product_notes")
    .select("position, notes(id, name, slug)")
    .eq("product_id", productId);
  return data || [];
}

async function getProductOccasions(productId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("product_occasions")
    .select("occasions(id, name, slug, icon)")
    .eq("product_id", productId);
  return data || [];
}

async function getReviews(productId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("reviews")
    .select("*, profiles(full_name)")
    .eq("product_id", productId)
    .eq("is_approved", true)
    .order("created_at", { ascending: false })
    .limit(10);
  return data || [];
}

async function getRelated(productId: string, familyId?: string, brandId?: string) {
  const supabase = await createClient();
  let query = supabase
    .from("products_with_rating")
    .select("*")
    .neq("id", productId)
    .limit(4);

  if (familyId) query = query.eq("family_id", familyId);
  else if (brandId) query = query.eq("brand_id", brandId);

  const { data } = await query;
  return data || [];
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Produto não encontrado" };

  return {
    title: `${product.name} - ${product.brand_name || "Top Parfum"}`,
    description:
      product.short_description ||
      product.description?.slice(0, 160) ||
      `Compre ${product.name} com entrega rápida e frete grátis acima de R$ 299`,
    openGraph: {
      title: product.name,
      description: product.short_description,
      images: product.image_url ? [product.image_url] : [],
    },
  };
}

const genderLabel: Record<string, string> = {
  male: "Masculino",
  female: "Feminino",
  unisex: "Unissex",
};

const positionLabel: Record<string, string> = {
  top: "Saída",
  heart: "Coração",
  base: "Base",
  general: "Notas",
};

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const [notes, occasions, reviews, related] = await Promise.all([
    getProductNotes(product.id),
    getProductOccasions(product.id),
    getReviews(product.id),
    getRelated(product.id, product.family_id, product.brand_id),
  ]);

  const discount = product.compare_at_price
    ? Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
    : 0;

  const url = `${process.env.NEXT_PUBLIC_APP_URL || "https://topparfum.com.br"}/produto/${slug}`;

  // Group notes by position
  const notesByPosition: Record<string, { name: string; slug: string }[]> = {};
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  notes.forEach((n: any) => {
    const pos = n.position || "general";
    if (!notesByPosition[pos]) notesByPosition[pos] = [];
    const noteData = Array.isArray(n.notes) ? n.notes[0] : n.notes;
    if (noteData) notesByPosition[pos].push(noteData);
  });

  return (
    <>
      <ProductSchema product={product} url={url} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <Link href="/" className="hover:text-yellow-400">Início</Link>
          <ChevronRight size={14} />
          <Link href="/perfumes" className="hover:text-yellow-400">Perfumes</Link>
          {product.brand_name && (
            <>
              <ChevronRight size={14} />
              <Link href={`/perfumes?brand=${product.brand_slug}`} className="hover:text-yellow-400">
                {product.brand_name}
              </Link>
            </>
          )}
          <ChevronRight size={14} />
          <span className="text-gray-300 truncate max-w-[200px]">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-12">
          {/* Image */}
          <div className="card-dark p-6 flex items-center justify-center aspect-square">
            {product.image_url ? (
              <div className="relative w-full h-full">
                <Image
                  src={product.image_url}
                  alt={product.name}
                  fill
                  className="object-contain"
                  priority
                />
              </div>
            ) : (
              <div className="text-8xl">🧴</div>
            )}
          </div>

          {/* Info */}
          <div>
            {product.brand_name && (
              <Link
                href={`/perfumes?brand=${product.brand_slug}`}
                className="text-yellow-400 text-sm font-semibold uppercase tracking-widest hover:underline"
              >
                {product.brand_name}
              </Link>
            )}
            <h1 className="text-3xl font-serif font-bold text-white mt-1 mb-3">
              {product.name}
            </h1>

            {/* Rating */}
            {(product.review_count ?? 0) > 0 && (
              <div className="flex items-center gap-2 mb-4">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      size={16}
                      className={
                        s <= Math.round(product.avg_rating ?? 0)
                          ? "text-yellow-400 fill-yellow-400"
                          : "text-gray-600"
                      }
                    />
                  ))}
                </div>
                <span className="text-sm text-gray-400">
                  {Number(product.avg_rating).toFixed(1)} ({product.review_count} avaliações)
                </span>
              </div>
            )}

            {/* Tags */}
            <div className="flex flex-wrap gap-2 mb-5">
              {product.gender && (
                <Link
                  href={`/perfumes?gender=${product.gender}`}
                  className="note-chip"
                >
                  {genderLabel[product.gender] || product.gender}
                </Link>
              )}
              {product.family_name && (
                <Link
                  href={`/perfumes?family=${product.family_slug}`}
                  className="note-chip"
                >
                  {product.family_name}
                </Link>
              )}
              {product.concentration && (
                <span className="note-chip">{product.concentration}</span>
              )}
              {product.volume_ml && (
                <span className="note-chip">{product.volume_ml}ml</span>
              )}
            </div>

            {/* Price */}
            <div className="mb-6">
              {product.compare_at_price && (
                <span className="text-sm text-gray-500 line-through block">
                  R$ {product.compare_at_price.toFixed(2).replace(".", ",")}
                </span>
              )}
              <div className="flex items-center gap-3">
                <span className="text-4xl font-bold text-yellow-400">
                  R$ {product.price.toFixed(2).replace(".", ",")}
                </span>
                {discount > 0 && <span className="badge-gold text-sm">-{discount}%</span>}
              </div>
              <p className="text-xs text-gray-500 mt-1">em até 12x sem juros</p>
            </div>

            <AddToCartButton product={product} />

            {/* Description */}
            {product.description && (
              <div className="mt-6 pt-6 border-t border-[#1a1a1a]">
                <h3 className="text-sm font-semibold text-gray-300 mb-2">Descrição</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{product.description}</p>
              </div>
            )}
          </div>
        </div>

        {/* Notes */}
        {Object.keys(notesByPosition).length > 0 && (
          <section className="mb-10">
            <h2 className="text-xl font-serif font-bold text-white mb-5">Notas Olfativas</h2>
            <div className="card-dark p-6">
              {Object.entries(notesByPosition).map(([pos, noteList]) => (
                <div key={pos} className="mb-4 last:mb-0">
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    {positionLabel[pos] || pos}
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {noteList.map((note) => (
                      <Link
                        key={note.slug}
                        href={`/notas/${note.slug}`}
                        className="note-chip"
                      >
                        {note.name}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Occasions */}
        {occasions.length > 0 && (
          <section className="mb-10">
            <h2 className="text-xl font-serif font-bold text-white mb-5">Ocasiões</h2>
            <div className="flex flex-wrap gap-2">
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {occasions.map((o: any) => {
                const occ = Array.isArray(o.occasions) ? o.occasions[0] : o.occasions;
                return occ ? (
                  <Link
                    key={occ.id}
                    href={`/perfumes?occasion=${occ.slug}`}
                    className="note-chip"
                  >
                    {occ.icon} {occ.name}
                  </Link>
                ) : null;
              })}
            </div>
          </section>
        )}

        {/* Reviews */}
        {reviews.length > 0 && (
          <section className="mb-10">
            <h2 className="text-xl font-serif font-bold text-white mb-5">Avaliações</h2>
            <div className="space-y-4">
              {reviews.map((review: { id: string; rating: number; title?: string; body?: string; created_at: string; profiles?: { full_name: string } }) => (
                <div key={review.id} className="card-dark p-5">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="text-sm font-medium text-gray-200">
                        {review.profiles?.full_name || "Cliente"}
                      </p>
                      <div className="flex mt-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            size={12}
                            className={s <= review.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-600"}
                          />
                        ))}
                      </div>
                    </div>
                    <span className="text-xs text-gray-500">
                      {new Date(review.created_at).toLocaleDateString("pt-BR")}
                    </span>
                  </div>
                  {review.title && <p className="text-sm font-semibold text-gray-200 mb-1">{review.title}</p>}
                  {review.body && <p className="text-sm text-gray-400">{review.body}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Related */}
        {related.length > 0 && (
          <section>
            <h2 className="text-xl font-serif font-bold text-white mb-5">Produtos Relacionados</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {related.map((p) => (
                <Link key={p.id} href={`/produto/${p.slug}`} className="product-card group block">
                  <div className="relative aspect-square bg-[#111] overflow-hidden">
                    {p.image_url ? (
                      <Image src={p.image_url} alt={p.name} fill className="object-contain p-3 group-hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-3xl">🧴</div>
                    )}
                  </div>
                  <div className="p-3">
                    <p className="text-xs text-yellow-400 uppercase tracking-wide truncate">{p.brand_name}</p>
                    <h3 className="text-sm text-gray-100 line-clamp-2 mt-0.5">{p.name}</h3>
                    <p className="text-sm font-bold text-yellow-400 mt-1">
                      R$ {p.price.toFixed(2).replace(".", ",")}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
