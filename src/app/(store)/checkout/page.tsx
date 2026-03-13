"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/store/cartStore";
import { Lock, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

const brazilStates = ["AC","AL","AM","AP","BA","CE","DF","ES","GO","MA","MG","MS","MT","PA","PB","PE","PI","PR","RJ","RN","RO","RR","RS","SC","SE","SP","TO"];

export default function CheckoutPage() {
  const router = useRouter();
  const { items, getSubtotal, clearCart } = useCartStore();
  const subtotal = getSubtotal();
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"stripe" | "mercadopago" | "pix">("pix");
  const [shipping, setShipping] = useState(0);

  const [form, setForm] = useState({
    full_name: "", email: "", street: "", number: "", complement: "",
    neighborhood: "", city: "", state: "SP", zip_code: "",
  });

  async function calculateShipping() {
    if (form.zip_code.replace(/\D/g, "").length !== 8) return;
    const res = await fetch("/api/shipping", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cep: form.zip_code, total: subtotal }),
    });
    const data = await res.json();
    if (data.options?.[0]) {
      setShipping(data.options[0].price);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (items.length === 0) return;
    setLoading(true);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({
            product_id: i.product_id,
            product_name: i.name,
            product_image: i.image_url,
            quantity: i.quantity,
            unit_price: i.price,
            total_price: i.price * i.quantity,
          })),
          shipping_address: form,
          shipping_cost: shipping,
          shipping_method: "PAC",
          payment_method: paymentMethod,
          customer_email: form.email,
          customer_name: form.full_name,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      clearCart();

      if (data.url) {
        window.location.href = data.url;
      } else {
        router.push(`/pedido/${data.order_id}`);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao processar pedido");
    } finally {
      setLoading(false);
    }
  }

  if (items.length === 0) {
    router.push("/carrinho");
    return null;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-serif font-bold text-white mb-8">Checkout</h1>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-5">
          {/* Personal */}
          <div className="card-dark p-5">
            <h2 className="text-sm font-semibold text-gray-200 mb-4">Dados Pessoais</h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="text-xs text-gray-500 block mb-1">Nome completo</label>
                <input required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="input-dark" />
              </div>
              <div className="col-span-2">
                <label className="text-xs text-gray-500 block mb-1">Email</label>
                <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-dark" />
              </div>
            </div>
          </div>

          {/* Address */}
          <div className="card-dark p-5">
            <h2 className="text-sm font-semibold text-gray-200 mb-4">Endereço de Entrega</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-gray-500 block mb-1">CEP</label>
                <input required value={form.zip_code} onChange={(e) => setForm({ ...form, zip_code: e.target.value })} onBlur={calculateShipping} className="input-dark" placeholder="00000-000" />
              </div>
              <div>
                <label className="text-xs text-gray-500 block mb-1">Estado</label>
                <select value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="input-dark">
                  {brazilStates.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="col-span-2">
                <label className="text-xs text-gray-500 block mb-1">Rua / Avenida</label>
                <input required value={form.street} onChange={(e) => setForm({ ...form, street: e.target.value })} className="input-dark" />
              </div>
              <div>
                <label className="text-xs text-gray-500 block mb-1">Número</label>
                <input required value={form.number} onChange={(e) => setForm({ ...form, number: e.target.value })} className="input-dark" />
              </div>
              <div>
                <label className="text-xs text-gray-500 block mb-1">Complemento</label>
                <input value={form.complement} onChange={(e) => setForm({ ...form, complement: e.target.value })} className="input-dark" placeholder="Apto, bloco..." />
              </div>
              <div>
                <label className="text-xs text-gray-500 block mb-1">Bairro</label>
                <input required value={form.neighborhood} onChange={(e) => setForm({ ...form, neighborhood: e.target.value })} className="input-dark" />
              </div>
              <div>
                <label className="text-xs text-gray-500 block mb-1">Cidade</label>
                <input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="input-dark" />
              </div>
            </div>
          </div>

          {/* Payment */}
          <div className="card-dark p-5">
            <h2 className="text-sm font-semibold text-gray-200 mb-4">Pagamento</h2>
            <div className="space-y-2">
              {[
                { id: "pix", label: "PIX", sub: "Aprovação imediata" },
                { id: "mercadopago", label: "Mercado Pago", sub: "Cartão, débito, boleto" },
                { id: "stripe", label: "Cartão de Crédito", sub: "Via Stripe (internacional)" },
              ].map((pm) => (
                <label key={pm.id} className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${paymentMethod === pm.id ? "border-yellow-400 bg-yellow-400/5" : "border-[#2a2a2a] hover:border-[#3a3a3a]"}`}>
                  <input type="radio" name="payment" value={pm.id} checked={paymentMethod === pm.id as "stripe" | "mercadopago" | "pix"} onChange={() => setPaymentMethod(pm.id as "stripe" | "mercadopago" | "pix")} className="accent-yellow-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-200">{pm.label}</p>
                    <p className="text-xs text-gray-500">{pm.sub}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="card-dark p-5 h-fit">
          <h2 className="text-sm font-semibold text-gray-200 mb-4">Resumo</h2>
          <div className="space-y-2 mb-4 text-sm text-gray-400">
            {items.map((item) => (
              <div key={item.product_id} className="flex justify-between">
                <span className="truncate flex-1 mr-2">{item.name} ×{item.quantity}</span>
                <span>R$ {(item.price * item.quantity).toFixed(2).replace(".", ",")}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-[#2a2a2a] pt-3 space-y-1 text-sm text-gray-400">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>R$ {subtotal.toFixed(2).replace(".", ",")}</span>
            </div>
            <div className="flex justify-between">
              <span>Frete</span>
              <span>{shipping === 0 && subtotal >= 299 ? "Grátis" : `R$ ${shipping.toFixed(2).replace(".", ",")}`}</span>
            </div>
            <div className="flex justify-between font-bold text-yellow-400 pt-2">
              <span>Total</span>
              <span>R$ {(subtotal + shipping).toFixed(2).replace(".", ",")}</span>
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-gold w-full mt-5">
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Lock size={16} />}
            {loading ? "Processando..." : "Confirmar Pedido"}
          </button>
          <p className="text-xs text-gray-500 text-center mt-2 flex items-center justify-center gap-1">
            <Lock size={10} /> Compra segura e criptografada
          </p>
        </div>
      </form>
    </div>
  );
}
