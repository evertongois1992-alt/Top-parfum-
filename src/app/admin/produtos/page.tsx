import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Produtos - Admin" };

export default async function ProdutosAdmin() {
  const supabase = await createClient();
  const { data: products } = await supabase
    .from("products_with_rating")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-2xl font-bold text-white">Produtos</h1>
        <div className="flex gap-2">
          <Link href="/admin/importar" className="btn-outline-gold text-sm">
            Importar Fragrantica
          </Link>
          <Link href="/admin/produtos/novo" className="btn-gold text-sm">
            + Novo Produto
          </Link>
        </div>
      </div>

      <div className="card-dark overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b border-[#2a2a2a]">
            <tr className="text-xs text-gray-500 uppercase">
              <th className="text-left px-4 py-3">Produto</th>
              <th className="text-left px-4 py-3">Marca</th>
              <th className="text-left px-4 py-3">Preço</th>
              <th className="text-left px-4 py-3">Estoque</th>
              <th className="text-left px-4 py-3">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {products?.map((p) => (
              <tr key={p.id} className="border-b border-[#1a1a1a] hover:bg-[#111] transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-[#111] rounded-lg overflow-hidden shrink-0">
                      {p.image_url ? (
                        <Image src={p.image_url} alt={p.name} width={40} height={40} className="object-contain w-full h-full p-1" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-lg">🧴</div>
                      )}
                    </div>
                    <div>
                      <p className="text-sm text-gray-200 font-medium line-clamp-1">{p.name}</p>
                      <p className="text-xs text-gray-500">{p.gender}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-gray-400">{p.brand_name || "—"}</td>
                <td className="px-4 py-3">
                  <p className="text-sm font-semibold text-yellow-400">
                    R$ {p.price.toFixed(2).replace(".", ",")}
                  </p>
                  {p.compare_at_price && (
                    <p className="text-xs text-gray-500 line-through">
                      R$ {p.compare_at_price.toFixed(2).replace(".", ",")}
                    </p>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs font-semibold ${p.stock === 0 ? "text-red-400" : p.stock <= 5 ? "text-yellow-400" : "text-green-400"}`}>
                    {p.stock === 0 ? "Esgotado" : `${p.stock} un.`}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${p.is_active ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-400"}`}>
                    {p.is_active ? "Ativo" : "Inativo"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Link href={`/produto/${p.slug}`} className="text-xs text-gray-400 hover:text-yellow-400">
                      Ver
                    </Link>
                    <Link href={`/admin/produtos/${p.id}`} className="text-xs text-yellow-400 hover:underline">
                      Editar
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
            {(!products || products.length === 0) && (
              <tr>
                <td colSpan={6} className="text-center py-10 text-gray-500">
                  Nenhum produto cadastrado.{" "}
                  <Link href="/admin/importar" className="text-yellow-400 hover:underline">
                    Importar do Fragrantica
                  </Link>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
