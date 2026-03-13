import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { CheckCircle, Package, Truck, Home } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Confirmação de Pedido" };

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function PedidoPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: order } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("id", id)
    .single();

  if (!order) notFound();

  const steps = [
    { label: "Pedido Recebido", done: true, icon: <CheckCircle size={18} /> },
    { label: "Pagamento Confirmado", done: order.status !== "pending", icon: <CheckCircle size={18} /> },
    { label: "Preparando", done: ["processing", "shipped", "delivered"].includes(order.status), icon: <Package size={18} /> },
    { label: "Enviado", done: ["shipped", "delivered"].includes(order.status), icon: <Truck size={18} /> },
    { label: "Entregue", done: order.status === "delivered", icon: <Home size={18} /> },
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="text-center mb-8">
        <CheckCircle size={48} className="text-yellow-400 mx-auto mb-3" />
        <h1 className="text-3xl font-serif font-bold text-white">Pedido Confirmado!</h1>
        <p className="text-gray-400 mt-2">
          Pedido #{id.slice(-8).toUpperCase()}
        </p>
      </div>

      {/* Timeline */}
      <div className="card-dark p-6 mb-6">
        <h2 className="text-sm font-semibold text-gray-300 mb-4 uppercase tracking-wider">
          Status do Pedido
        </h2>
        <div className="space-y-3">
          {steps.map((step) => (
            <div key={step.label} className="flex items-center gap-3">
              <div className={step.done ? "text-yellow-400" : "text-gray-600"}>
                {step.icon}
              </div>
              <span className={`text-sm ${step.done ? "text-gray-200" : "text-gray-500"}`}>
                {step.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* PIX instructions */}
      {order.payment_method === "pix" && order.status === "pending" && (
        <div className="card-dark p-6 mb-6 border-yellow-400/30">
          <h2 className="text-sm font-semibold text-yellow-400 mb-3">Instruções de Pagamento PIX</h2>
          <p className="text-sm text-gray-300">
            Use o código PIX abaixo para efetuar o pagamento. O pedido será confirmado em instantes.
          </p>
          <div className="bg-[#111] rounded p-3 mt-3 font-mono text-xs text-gray-300 break-all">
            {order.payment_id || "Código PIX não disponível"}
          </div>
        </div>
      )}

      {/* Items */}
      <div className="card-dark p-6 mb-6">
        <h2 className="text-sm font-semibold text-gray-300 mb-4 uppercase tracking-wider">
          Itens do Pedido
        </h2>
        <div className="space-y-3">
          {order.order_items?.map((item: { id: string; product_name: string; quantity: number; unit_price: number; total_price: number }) => (
            <div key={item.id} className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-200">{item.product_name}</p>
                <p className="text-xs text-gray-500">Qtd: {item.quantity} × R$ {item.unit_price.toFixed(2).replace(".", ",")}</p>
              </div>
              <p className="text-sm font-semibold text-yellow-400">
                R$ {item.total_price.toFixed(2).replace(".", ",")}
              </p>
            </div>
          ))}
          <div className="border-t border-[#2a2a2a] pt-3 mt-3">
            <div className="flex justify-between text-sm text-gray-400">
              <span>Subtotal</span>
              <span>R$ {order.subtotal.toFixed(2).replace(".", ",")}</span>
            </div>
            <div className="flex justify-between text-sm text-gray-400">
              <span>Frete</span>
              <span>R$ {order.shipping_cost.toFixed(2).replace(".", ",")}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-sm text-green-400">
                <span>Desconto</span>
                <span>-R$ {order.discount.toFixed(2).replace(".", ",")}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-bold text-yellow-400 mt-2">
              <span>Total</span>
              <span>R$ {order.total.toFixed(2).replace(".", ",")}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tracking */}
      {order.tracking_code && (
        <div className="card-dark p-6 mb-6">
          <h2 className="text-sm font-semibold text-gray-300 mb-2 uppercase tracking-wider">
            Rastreamento
          </h2>
          <p className="text-sm text-gray-400">Código de rastreio:</p>
          <a
            href={`https://rastreamento.correios.com.br/app/index.php?objetos=${order.tracking_code}`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-yellow-400 hover:underline"
          >
            {order.tracking_code}
          </a>
        </div>
      )}

      <div className="flex gap-3">
        <Link href="/" className="btn-outline-gold flex-1 text-center">
          Continuar Comprando
        </Link>
        <Link href="/conta" className="btn-gold flex-1 text-center">
          Meus Pedidos
        </Link>
      </div>
    </div>
  );
}
