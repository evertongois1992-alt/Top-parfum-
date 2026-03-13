"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, ChevronUp, SlidersHorizontal, X } from "lucide-react";
import { Brand, Note, OlfactoryFamily, Occasion } from "@/types";

interface Props {
  brands: Brand[];
  families: OlfactoryFamily[];
  notes: Note[];
  occasions: Occasion[];
}

const genderOptions = [
  { value: "male", label: "Masculino" },
  { value: "female", label: "Feminino" },
  { value: "unisex", label: "Unissex" },
];

const priceRanges = [
  { label: "Até R$ 150", min: 0, max: 150 },
  { label: "R$ 150 – R$ 300", min: 150, max: 300 },
  { label: "R$ 300 – R$ 500", min: 300, max: 500 },
  { label: "Acima de R$ 500", min: 500, max: 9999 },
];

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(true);

  return (
    <div className="border-b border-[#2a2a2a] py-4">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between w-full text-sm font-semibold text-gray-200 mb-2"
      >
        {title}
        {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>
      {open && <div className="mt-2">{children}</div>}
    </div>
  );
}

export default function ProductFilters({ brands, families, notes, occasions }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mobileOpen, setMobileOpen] = useState(false);

  const currentGender = searchParams.get("gender") || "";
  const currentBrands = searchParams.getAll("brand");
  const currentFamilies = searchParams.getAll("family");
  const currentNotes = searchParams.getAll("note");
  const currentOccasions = searchParams.getAll("occasion");
  const currentPriceMin = searchParams.get("priceMin") || "";
  const currentPriceMax = searchParams.get("priceMax") || "";
  const onSale = searchParams.get("sale") === "true";
  const featured = searchParams.get("featured") === "true";

  function updateParam(key: string, value: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    if (value === null) {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    params.delete("page");
    router.push(`/perfumes?${params.toString()}`);
  }

  function toggleArrayParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    const values = params.getAll(key);
    params.delete(key);
    if (values.includes(value)) {
      values.filter((v) => v !== value).forEach((v) => params.append(key, v));
    } else {
      [...values, value].forEach((v) => params.append(key, v));
    }
    params.delete("page");
    router.push(`/perfumes?${params.toString()}`);
  }

  function setPriceRange(min: number, max: number) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("priceMin", String(min));
    params.set("priceMax", String(max));
    params.delete("page");
    router.push(`/perfumes?${params.toString()}`);
  }

  function clearFilters() {
    router.push("/perfumes");
  }

  const hasFilters =
    currentGender ||
    currentBrands.length ||
    currentFamilies.length ||
    currentNotes.length ||
    currentPriceMin ||
    onSale ||
    featured;

  const filterContent = (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-100 flex items-center gap-2">
          <SlidersHorizontal size={16} /> Filtros
        </h3>
        {hasFilters && (
          <button
            onClick={clearFilters}
            className="text-xs text-yellow-400 hover:underline"
          >
            Limpar
          </button>
        )}
      </div>

      {/* Quick filters */}
      <div className="flex gap-2 mb-2">
        <button
          onClick={() => updateParam("sale", onSale ? null : "true")}
          className={`text-xs px-3 py-1 rounded-full border transition-colors ${
            onSale
              ? "bg-yellow-400 text-black border-yellow-400"
              : "border-[#2a2a2a] text-gray-400 hover:border-yellow-400"
          }`}
        >
          Promoção
        </button>
        <button
          onClick={() => updateParam("featured", featured ? null : "true")}
          className={`text-xs px-3 py-1 rounded-full border transition-colors ${
            featured
              ? "bg-yellow-400 text-black border-yellow-400"
              : "border-[#2a2a2a] text-gray-400 hover:border-yellow-400"
          }`}
        >
          Destaque
        </button>
      </div>

      {/* Gender */}
      <Section title="Gênero">
        {genderOptions.map((g) => (
          <button
            key={g.value}
            onClick={() => updateParam("gender", currentGender === g.value ? null : g.value)}
            className={`block w-full text-left text-sm py-1 px-2 rounded transition-colors ${
              currentGender === g.value
                ? "text-yellow-400 bg-yellow-400/10"
                : "text-gray-400 hover:text-gray-200"
            }`}
          >
            {g.label}
          </button>
        ))}
      </Section>

      {/* Price */}
      <Section title="Preço">
        {priceRanges.map((r) => {
          const active = currentPriceMin === String(r.min) && currentPriceMax === String(r.max);
          return (
            <button
              key={r.label}
              onClick={() => setPriceRange(r.min, r.max)}
              className={`block w-full text-left text-sm py-1 px-2 rounded transition-colors ${
                active ? "text-yellow-400 bg-yellow-400/10" : "text-gray-400 hover:text-gray-200"
              }`}
            >
              {r.label}
            </button>
          );
        })}
      </Section>

      {/* Brands */}
      {brands.length > 0 && (
        <Section title="Marca">
          <div className="max-h-48 overflow-y-auto space-y-1">
            {brands.map((b) => (
              <label key={b.id} className="flex items-center gap-2 cursor-pointer py-0.5">
                <input
                  type="checkbox"
                  checked={currentBrands.includes(b.slug)}
                  onChange={() => toggleArrayParam("brand", b.slug)}
                  className="accent-yellow-400"
                />
                <span className="text-sm text-gray-400 hover:text-gray-200">{b.name}</span>
              </label>
            ))}
          </div>
        </Section>
      )}

      {/* Families */}
      {families.length > 0 && (
        <Section title="Família Olfativa">
          <div className="flex flex-wrap gap-2">
            {families.map((f) => (
              <button
                key={f.id}
                onClick={() => toggleArrayParam("family", f.slug)}
                className={`note-chip ${
                  currentFamilies.includes(f.slug) ? "border-yellow-400 text-yellow-400" : ""
                }`}
              >
                {f.icon} {f.name}
              </button>
            ))}
          </div>
        </Section>
      )}

      {/* Notes */}
      {notes.length > 0 && (
        <Section title="Notas Olfativas">
          <div className="max-h-48 overflow-y-auto flex flex-wrap gap-1">
            {notes.slice(0, 30).map((n) => (
              <button
                key={n.id}
                onClick={() => toggleArrayParam("note", n.slug)}
                className={`note-chip text-xs ${
                  currentNotes.includes(n.slug) ? "border-yellow-400 text-yellow-400" : ""
                }`}
              >
                {n.name}
              </button>
            ))}
          </div>
        </Section>
      )}

      {/* Occasions */}
      {occasions.length > 0 && (
        <Section title="Ocasião">
          {occasions.map((o) => (
            <label key={o.id} className="flex items-center gap-2 cursor-pointer py-0.5">
              <input
                type="checkbox"
                checked={currentOccasions.includes(o.slug)}
                onChange={() => toggleArrayParam("occasion", o.slug)}
                className="accent-yellow-400"
              />
              <span className="text-sm text-gray-400 hover:text-gray-200">
                {o.icon} {o.name}
              </span>
            </label>
          ))}
        </Section>
      )}
    </div>
  );

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setMobileOpen(true)}
        className="md:hidden flex items-center gap-2 btn-outline-gold text-sm mb-4"
      >
        <SlidersHorizontal size={16} /> Filtros
        {hasFilters && (
          <span className="badge-gold">
            {[currentGender, ...currentBrands, ...currentFamilies, ...currentNotes].filter(Boolean).length}
          </span>
        )}
      </button>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="flex-1 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className="w-80 bg-[#0d0d0d] border-l border-[#2a2a2a] overflow-y-auto p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-100">Filtros</h3>
              <button onClick={() => setMobileOpen(false)}>
                <X size={20} className="text-gray-400" />
              </button>
            </div>
            {filterContent}
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <div className="hidden md:block">{filterContent}</div>
    </>
  );
}
