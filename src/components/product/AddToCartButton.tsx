"use client";

import { useState } from "react";
import { ShoppingCart, Check } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { Product } from "@/types";
import toast from "react-hot-toast";

interface Props {
  product: Product;
}

export default function AddToCartButton({ product }: Props) {
  const [added, setAdded] = useState(false);
  const [qty, setQty] = useState(1);
  const addItem = useCartStore((s) => s.addItem);

  function handleAdd() {
    addItem({
      id: `${product.id}-${Date.now()}`,
      product_id: product.id,
      name: product.name,
      brand: product.brand_name || "",
      price: product.price,
      image_url: product.image_url,
      quantity: qty,
      slug: product.slug,
      stock: product.stock,
    });
    setAdded(true);
    toast.success("Adicionado ao carrinho!");
    setTimeout(() => setAdded(false), 2000);
  }

  if (product.stock === 0) {
    return (
      <button disabled className="btn-gold w-full py-3.5 opacity-50 cursor-not-allowed">
        Produto Indisponível
      </button>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Quantity */}
      <div className="flex items-center gap-3">
        <label className="text-sm text-gray-400">Quantidade:</label>
        <div className="flex items-center border border-[#2a2a2a] rounded-lg overflow-hidden">
          <button
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="px-3 py-1.5 text-gray-400 hover:bg-[#222] transition-colors"
          >
            −
          </button>
          <span className="px-4 py-1.5 text-gray-100 text-sm min-w-[3rem] text-center">
            {qty}
          </span>
          <button
            onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
            className="px-3 py-1.5 text-gray-400 hover:bg-[#222] transition-colors"
          >
            +
          </button>
        </div>
        <span className="text-xs text-gray-500">{product.stock} disponíveis</span>
      </div>

      <button
        onClick={handleAdd}
        className={`btn-gold py-3.5 text-base w-full transition-all ${
          added ? "bg-green-500" : ""
        }`}
      >
        {added ? (
          <>
            <Check size={18} /> Adicionado!
          </>
        ) : (
          <>
            <ShoppingCart size={18} /> Adicionar ao Carrinho
          </>
        )}
      </button>
    </div>
  );
}
