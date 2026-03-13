"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Plus, Pencil, Trash2, Save, X } from "lucide-react";
import toast from "react-hot-toast";

interface Brand {
  id: string;
  name: string;
  slug: string;
  country?: string;
  description?: string;
}

function slugify(text: string): string {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").trim();
}

export default function MarcasAdmin() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [form, setForm] = useState({ name: "", slug: "", country: "", description: "" });
  const [editId, setEditId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const supabase = createClient();

  useEffect(() => { loadBrands(); }, []);

  async function loadBrands() {
    const { data } = await supabase.from("brands").select("*").order("name");
    setBrands(data || []);
  }

  function startEdit(brand: Brand) {
    setEditId(brand.id);
    setForm({ name: brand.name, slug: brand.slug, country: brand.country || "", description: brand.description || "" });
  }

  async function handleSave() {
    setLoading(true);
    try {
      const payload = { ...form, slug: form.slug || slugify(form.name) };
      if (editId) {
        const { error } = await supabase.from("brands").update(payload).eq("id", editId);
        if (error) throw error;
        toast.success("Marca atualizada!");
      } else {
        const { error } = await supabase.from("brands").insert(payload);
        if (error) throw error;
        toast.success("Marca criada!");
      }
      setForm({ name: "", slug: "", country: "", description: "" });
      setEditId(null);
      loadBrands();
    } catch (e) {
      toast.error("Erro ao salvar marca");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Excluir esta marca?")) return;
    await supabase.from("brands").delete().eq("id", id);
    toast.success("Marca excluída");
    loadBrands();
  }

  return (
    <div className="p-6 max-w-3xl">
      <h1 className="text-2xl font-bold text-white mb-5">Marcas</h1>

      {/* Form */}
      <div className="card-dark p-5 mb-6">
        <h2 className="text-sm font-semibold text-gray-300 mb-4">
          {editId ? "Editar Marca" : "Nova Marca"}
        </h2>
        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className="text-xs text-gray-500 block mb-1">Nome *</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value, slug: slugify(e.target.value) })}
              className="input-dark"
              placeholder="Chanel"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">Slug</label>
            <input
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className="input-dark"
              placeholder="chanel"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">País</label>
            <input
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
              className="input-dark"
              placeholder="França"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">Descrição</label>
            <input
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input-dark"
              placeholder="Descrição breve"
            />
          </div>
        </div>
        <div className="flex gap-2 justify-end">
          {editId && (
            <button onClick={() => { setEditId(null); setForm({ name: "", slug: "", country: "", description: "" }); }} className="btn-outline-gold text-sm">
              <X size={14} /> Cancelar
            </button>
          )}
          <button onClick={handleSave} disabled={!form.name || loading} className="btn-gold text-sm">
            {editId ? <><Save size={14} /> Salvar</> : <><Plus size={14} /> Criar</>}
          </button>
        </div>
      </div>

      {/* List */}
      <div className="card-dark overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b border-[#2a2a2a]">
            <tr className="text-xs text-gray-500 uppercase">
              <th className="text-left px-4 py-3">Nome</th>
              <th className="text-left px-4 py-3">País</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {brands.map((brand) => (
              <tr key={brand.id} className="border-b border-[#1a1a1a] hover:bg-[#111] transition-colors">
                <td className="px-4 py-3">
                  <p className="text-gray-200">{brand.name}</p>
                  <p className="text-xs text-gray-500">{brand.slug}</p>
                </td>
                <td className="px-4 py-3 text-xs text-gray-400">{brand.country || "—"}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <button onClick={() => startEdit(brand)} className="text-yellow-400 hover:text-yellow-300">
                      <Pencil size={14} />
                    </button>
                    <button onClick={() => handleDelete(brand.id)} className="text-red-400 hover:text-red-300">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {brands.length === 0 && (
              <tr>
                <td colSpan={3} className="text-center py-8 text-gray-500">Nenhuma marca cadastrada</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
