"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Download, Loader2, Save, X, Check } from "lucide-react";
import Image from "next/image";
import toast from "react-hot-toast";

interface FragranticaData {
  name: string;
  brand: string;
  image_url: string;
  description: string;
  gender: "male" | "female" | "unisex";
  family: string;
  top_notes: string[];
  heart_notes: string[];
  base_notes: string[];
  occasions: string[];
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

export default function ImportarPage() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [data, setData] = useState<FragranticaData | null>(null);
  const [price, setPrice] = useState("");
  const [comparePrice, setComparePrice] = useState("");
  const [stock, setStock] = useState("0");
  const [volume, setVolume] = useState("");
  const [concentration, setConcentration] = useState("EDP");
  const [error, setError] = useState("");

  async function handleFetch() {
    if (!url.includes("fragrantica.com")) {
      setError("Por favor, insira uma URL válida do Fragrantica.com");
      return;
    }
    setLoading(true);
    setError("");
    setData(null);
    setSaved(false);

    try {
      const res = await fetch("/api/fragrantica", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const json = await res.json();
      if (json.error) throw new Error(json.error);
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao importar");
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!data || !price) return;
    setSaving(true);
    const supabase = createClient();

    try {
      // Upsert brand
      let brandId: string | null = null;
      if (data.brand) {
        const { data: brand } = await supabase
          .from("brands")
          .upsert({ name: data.brand, slug: slugify(data.brand) }, { onConflict: "slug" })
          .select("id")
          .single();
        brandId = brand?.id || null;
      }

      // Upsert family
      let familyId: string | null = null;
      if (data.family) {
        const { data: family } = await supabase
          .from("olfactory_families")
          .upsert({ name: data.family, slug: slugify(data.family) }, { onConflict: "slug" })
          .select("id")
          .single();
        familyId = family?.id || null;
      }

      // Create product slug
      const slug = slugify(`${data.brand}-${data.name}-${volume || "50ml"}`);

      // Insert product
      const { data: product, error: productError } = await supabase
        .from("products")
        .insert({
          name: data.name,
          slug,
          brand_id: brandId,
          family_id: familyId,
          description: data.description,
          gender: data.gender,
          price: parseFloat(price),
          compare_at_price: comparePrice ? parseFloat(comparePrice) : null,
          stock: parseInt(stock),
          volume_ml: volume ? parseInt(volume) : null,
          concentration,
          image_url: data.image_url,
          is_active: true,
        })
        .select("id")
        .single();

      if (productError) throw new Error(productError.message);
      const productId = product.id;

      // Upsert notes and link
      const noteMap: { name: string; position: string }[] = [
        ...data.top_notes.map((n) => ({ name: n, position: "top" })),
        ...data.heart_notes.map((n) => ({ name: n, position: "heart" })),
        ...data.base_notes.map((n) => ({ name: n, position: "base" })),
      ];

      for (const note of noteMap) {
        const { data: noteRow } = await supabase
          .from("notes")
          .upsert({ name: note.name, slug: slugify(note.name), category: note.position as "top" | "heart" | "base" }, { onConflict: "slug" })
          .select("id")
          .single();

        if (noteRow) {
          await supabase
            .from("product_notes")
            .upsert({ product_id: productId, note_id: noteRow.id, position: note.position }, { onConflict: "product_id,note_id" });
        }
      }

      // Upsert occasions
      for (const occ of data.occasions) {
        const { data: occRow } = await supabase
          .from("occasions")
          .upsert({ name: occ, slug: slugify(occ) }, { onConflict: "slug" })
          .select("id")
          .single();

        if (occRow) {
          await supabase
            .from("product_occasions")
            .upsert({ product_id: productId, occasion_id: occRow.id }, { onConflict: "product_id,occasion_id" });
        }
      }

      toast.success("Produto importado com sucesso!");
      setSaved(true);
      setUrl("");
      setData(null);
      setPrice("");
      setComparePrice("");
      setStock("0");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao salvar");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-6 max-w-4xl">
      <h1 className="text-2xl font-bold text-white mb-1">Importar do Fragrantica</h1>
      <p className="text-sm text-gray-400 mb-6">
        Cole o link de um perfume do Fragrantica para importar automaticamente
      </p>

      {/* URL input */}
      <div className="card-dark p-5 mb-6">
        <div className="flex gap-3">
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="input-dark flex-1"
            placeholder="https://www.fragrantica.com.br/perfume/..."
          />
          <button
            onClick={handleFetch}
            disabled={loading || !url}
            className="btn-gold whitespace-nowrap"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
            {loading ? "Importando..." : "Importar"}
          </button>
        </div>
        {error && (
          <div className="flex items-start gap-2 mt-3 p-3 bg-red-900/20 border border-red-500/30 rounded-lg">
            <X size={16} className="text-red-400 shrink-0 mt-0.5" />
            <p className="text-sm text-red-300">{error}</p>
          </div>
        )}
      </div>

      {/* Preview & edit */}
      {data && (
        <div className="card-dark p-5">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-gray-200">Dados Importados</h2>
            {saved && (
              <span className="flex items-center gap-1 text-green-400 text-sm">
                <Check size={14} /> Salvo!
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Image */}
            <div>
              {data.image_url && (
                <div className="relative w-full aspect-square bg-[#111] rounded-lg overflow-hidden mb-3">
                  <Image src={data.image_url} alt={data.name} fill className="object-contain p-4" />
                </div>
              )}
              <div>
                <label className="text-xs text-gray-500 block mb-1">URL da imagem</label>
                <input
                  value={data.image_url}
                  onChange={(e) => setData({ ...data, image_url: e.target.value })}
                  className="input-dark text-xs"
                />
              </div>
            </div>

            {/* Fields */}
            <div className="md:col-span-2 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-500 block mb-1">Nome</label>
                  <input
                    value={data.name}
                    onChange={(e) => setData({ ...data, name: e.target.value })}
                    className="input-dark"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 block mb-1">Marca</label>
                  <input
                    value={data.brand}
                    onChange={(e) => setData({ ...data, brand: e.target.value })}
                    className="input-dark"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 block mb-1">Gênero</label>
                  <select
                    value={data.gender}
                    onChange={(e) => setData({ ...data, gender: e.target.value as "male" | "female" | "unisex" })}
                    className="input-dark"
                  >
                    <option value="male">Masculino</option>
                    <option value="female">Feminino</option>
                    <option value="unisex">Unissex</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-500 block mb-1">Família Olfativa</label>
                  <input
                    value={data.family}
                    onChange={(e) => setData({ ...data, family: e.target.value })}
                    className="input-dark"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 block mb-1">Preço (R$) *</label>
                  <input
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="input-dark"
                    placeholder="299.90"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 block mb-1">Preço Comparativo (R$)</label>
                  <input
                    type="number"
                    value={comparePrice}
                    onChange={(e) => setComparePrice(e.target.value)}
                    className="input-dark"
                    placeholder="399.90"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 block mb-1">Volume (ml)</label>
                  <input
                    type="number"
                    value={volume}
                    onChange={(e) => setVolume(e.target.value)}
                    className="input-dark"
                    placeholder="50"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 block mb-1">Concentração</label>
                  <select
                    value={concentration}
                    onChange={(e) => setConcentration(e.target.value)}
                    className="input-dark"
                  >
                    {["EDT", "EDP", "Parfum", "Cologne", "Body Splash"].map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-500 block mb-1">Estoque</label>
                  <input
                    type="number"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="input-dark"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-gray-500 block mb-1">Descrição</label>
                <textarea
                  value={data.description}
                  onChange={(e) => setData({ ...data, description: e.target.value })}
                  className="input-dark resize-none h-24"
                />
              </div>

              {/* Notes preview */}
              {(data.top_notes.length > 0 || data.heart_notes.length > 0 || data.base_notes.length > 0) && (
                <div className="bg-[#111] rounded-lg p-3">
                  <p className="text-xs font-semibold text-gray-400 mb-2">Notas detectadas:</p>
                  {[
                    { label: "Saída", notes: data.top_notes },
                    { label: "Coração", notes: data.heart_notes },
                    { label: "Base", notes: data.base_notes },
                  ].map(({ label, notes }) =>
                    notes.length > 0 ? (
                      <div key={label} className="mb-1">
                        <span className="text-xs text-gray-500">{label}: </span>
                        <span className="text-xs text-gray-300">{notes.join(", ")}</span>
                      </div>
                    ) : null
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end mt-5 pt-5 border-t border-[#1a1a1a]">
            <button
              onClick={handleSave}
              disabled={saving || !price}
              className="btn-gold"
            >
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              {saving ? "Salvando..." : "Salvar Produto"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
