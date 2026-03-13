"use client";

import Link from "next/link";
import Image from "next/image";
import { useCartStore } from "@/store/cartStore";
import { Trash2, Plus, Minus, ShoppingBag } from "lucide-react";

export default function CarrinhoPage() {
  const { items, removeItem, updateQuantity, getSubtotal } = useCartStore();
  const subtotal = getSubtotal();

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <ShoppingBag size={64} className="text-gray-600 mx-auto mb-4" />
        <h1 className="text-2xl font-serif font-bold text-white mb-2">Carrinho Vazio</h1>
        <p className="text-gray-400 mb-6">Você ainda não adicionou nenhum perfume.</p>
        <Link href="/perfumes" className="btn-gold">
          Explorar Perfumes
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-serif font-bold text-white mb-8">Carrinho</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2 space-y-3">
          {items.map((item) => (
            <div key={item.product_id} className="card-dark p-4 flex gap-4">
              <div className="w-20 h-20 bg-[#111] rounded-lg shrink-0 overflow-hidden">
                {item.image_url ? (
                  <Image src={item.image_url} alt={item.name} width={80} height={80} className="object-contain w-full h-full p-2" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-2xl">🧴</div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-yellow-400 font-medium">{item.brand}</p>
                <h3 className="text-sm font-semibold text-gray-100 truncate">{item.name}</h3>
                <p className="text-sm font-bold text-yellow-400 mt-1">
                  R$ {item.price.toFixed(2).replace(".", ",")}
                </p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <button onClick={() => removeItem(item.product_id)} className="text-gray-500 hover:text-red-400">
                  <Trash2 size={14} />
                </button>
                <div className="flex items-center border border-[#2a2a2a] rounded overflow-hidden">
                  <button
                    onClick={() => {
                      if (item.quantity <= 1) removeItem(item.product_id);
                      else updateQuantity(item.product_id, item.quantity - 1);
                    }}
                    className="px-2 py-1 text-gray-400 hover:bg-[#222]"
                  >
                    <Minus size={12} />
                  </button>
                  <span className="px-3 text-xs text-gray-200">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.product_id, Math.min(item.stock, item.quantity + 1))}
                    className="px-2 py-1 text-gray-400 hover:bg-[#222]"
                  >
                    <Plus size={12} />
                  </button>
                </div>
                <p className="text-xs font-semibold text-gray-300">
                  R$ {(item.price * item.quantity).toFixed(2).replace(".", ",")}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="card-dark p-5 h-fit">
          <h2 className="text-sm font-semibold text-gray-200 mb-4">Resumo</h2>
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-sm text-gray-400">
              <span>Subtotal</span>
              <span>R$ {subtotal.toFixed(2).replace(".", ",")}</span>
            </div>
            <div className="flex justify-between text-sm text-gray-400">
              <span>Frete</span>
              <span>{subtotal >= 299 ? "Grátis" : "A calcular"}</span>
            </div>
          </div>
          <div className="border-t border-[#2a2a2a] pt-3 mb-5">
            <div className="flex justify-between font-bold text-yellow-400">
              <span>Total</span>
              <span>R$ {subtotal.toFixed(2).replace(".", ",")}</span>
            </div>
          </div>
          <Link href="/checkout" className="btn-gold w-full text-center block">
            Finalizar Compra
          </Link>
          <Link href="/perfumes" className="btn-outline-gold w-full text-center block mt-2 text-sm">
            Continuar Comprando
          </Link>
        </div>
      </div>
    </div>
  );
}
