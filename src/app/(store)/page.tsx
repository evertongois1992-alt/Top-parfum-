import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import { Product, OlfactoryFamily } from "@/types";
import { ArrowRight, Star, Truck, Shield, RotateCcw, MessageCircle } from "lucide-react";

async function getFeaturedProducts(): Promise<Product[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("products_with_rating")
    .select("*")
    .eq("is_featured", true)
    .limit(8);
  return data || [];
}

async function getNewProducts(): Promise<Product[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("products_with_rating")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(8);
  return data || [];
}

async function getFamilies(): Promise<OlfactoryFamily[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("olfactory_families").select("*").limit(9);
  return data || [];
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
        {product.is_featured && (
          <span className="absolute top-2 right-2 badge-gold">Destaque</span>
        )}
      </div>
      <div className="p-4">
        <p className="text-xs text-yellow-400 font-medium mb-1 uppercase tracking-wide">
          {product.brand_name}
        </p>
        <h3 className="text-sm font-semibold text-gray-100 mb-2 line-clamp-2">{product.name}</h3>
        {(product.avg_rating ?? 0) > 0 && (
          <div className="flex items-center gap-1 mb-2">
            <Star size={12} className="text-yellow-400 fill-yellow-400" />
            <span className="text-xs text-gray-400">
              {Number(product.avg_rating).toFixed(1)} ({product.review_count})
            </span>
          </div>
        )}
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-yellow-400">
            R$ {product.price.toFixed(2).replace(".", ",")}
          </span>
          {product.compare_at_price && (
            <span className="text-sm text-gray-500 line-through">
              R$ {product.compare_at_price.toFixed(2).replace(".", ",")}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

export default async function HomePage() {
  const [featured, newProducts, families] = await Promise.all([
    getFeaturedProducts(),
    getNewProducts(),
    getFamilies(),
  ]);

  return (
    <>
      {/* Hero */}
      <section className="relative min-h-[80vh] flex items-center overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(240,180,41,0.15) 0%, transparent 70%), linear-gradient(180deg, #0d0d0d 0%, #111 100%)",
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="max-w-2xl">
            <span className="badge-gold text-sm mb-4 inline-block">
              ✨ Coleção Premium 2025
            </span>
            <h1 className="text-5xl md:text-7xl font-serif font-bold text-white leading-tight mb-6">
              A Arte do
              <br />
              <span className="text-gradient-gold">Perfume Perfeito</span>
            </h1>
            <p className="text-lg text-gray-300 mb-8 leading-relaxed">
              Descubra fragrâncias que contam histórias. Importados exclusivos, marcas
              premium e fragrâncias únicas entregues na sua porta.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/perfumes" className="btn-gold text-base px-8 py-3.5">
                Explorar Coleção <ArrowRight size={18} />
              </Link>
              <button
                data-chatbot="open"
                className="btn-outline-gold text-base px-8 py-3.5"
              >
                <MessageCircle size={18} /> Consultora Virtual
              </button>
            </div>

            <div className="flex items-center gap-8 mt-10 text-sm text-gray-400">
              <div className="text-center">
                <p className="text-2xl font-bold text-white">500+</p>
                <p>Fragrâncias</p>
              </div>
              <div className="w-px h-8 bg-[#2a2a2a]" />
              <div className="text-center">
                <p className="text-2xl font-bold text-white">50+</p>
                <p>Marcas</p>
              </div>
              <div className="w-px h-8 bg-[#2a2a2a]" />
              <div className="text-center">
                <p className="text-2xl font-bold text-white">98%</p>
                <p>Satisfação</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="border-y border-[#1a1a1a] bg-[#0f0f0f]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              { icon: <Truck size={20} />, title: "Frete Grátis", desc: "Compras acima de R$ 299" },
              { icon: <Shield size={20} />, title: "100% Original", desc: "Autenticidade garantida" },
              { icon: <RotateCcw size={20} />, title: "Troca Fácil", desc: "Até 30 dias após a compra" },
            ].map((b) => (
              <div key={b.title} className="flex items-center gap-3 text-sm">
                <div className="text-yellow-400">{b.icon}</div>
                <div>
                  <p className="font-semibold text-gray-100">{b.title}</p>
                  <p className="text-gray-500">{b.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Olfactory Families */}
      {families.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-serif font-bold text-white">
              Por Família Olfativa
            </h2>
            <Link href="/perfumes" className="text-sm text-yellow-400 hover:underline flex items-center gap-1">
              Ver todos <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-9 gap-3">
            {families.map((family) => (
              <Link
                key={family.id}
                href={`/perfumes?family=${family.slug}`}
                className="card-dark p-3 text-center hover:border-yellow-400/50 transition-colors rounded-xl group"
              >
                <div className="text-2xl mb-2">{family.icon || "🌸"}</div>
                <p className="text-xs text-gray-300 font-medium group-hover:text-yellow-400 transition-colors">
                  {family.name}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      {featured.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-serif font-bold text-white">Destaques</h2>
            <Link href="/perfumes?featured=true" className="text-sm text-yellow-400 hover:underline flex items-center gap-1">
              Ver todos <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div
          className="relative overflow-hidden rounded-2xl p-10 text-center"
          style={{
            background:
              "linear-gradient(135deg, #1a1200 0%, #2a1e00 50%, #1a1200 100%)",
            border: "1px solid rgba(240,180,41,0.3)",
          }}
        >
          <div
            className="absolute inset-0 opacity-20"
            style={{
              background:
                "radial-gradient(circle at 50% 50%, rgba(240,180,41,0.4) 0%, transparent 70%)",
            }}
          />
          <div className="relative">
            <p className="badge-gold mb-4">Não sabe qual escolher?</p>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-white mb-4">
              Nossa Consultora Virtual te ajuda
            </h2>
            <p className="text-gray-300 mb-8 max-w-xl mx-auto">
              Responda algumas perguntas e encontre o perfume ideal para o seu estilo,
              personalidade e ocasião.
            </p>
            <button
              data-chatbot="open"
              className="btn-gold text-base px-8 py-3.5"
            >
              <MessageCircle size={18} /> Falar com a Consultora
            </button>
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      {newProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-serif font-bold text-white">Novidades</h2>
            <Link href="/perfumes" className="text-sm text-yellow-400 hover:underline flex items-center gap-1">
              Ver todos <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {newProducts.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
