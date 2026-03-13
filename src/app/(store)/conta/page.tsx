import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Minha Conta",
};

export default async function ContaPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?redirect=/conta");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const { data: orders } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(10);

  const statusColors: Record<string, string> = {
    pending: "text-yellow-400",
    paid: "text-blue-400",
    processing: "text-purple-400",
    shipped: "text-cyan-400",
    delivered: "text-green-400",
    cancelled: "text-red-400",
    refunded: "text-gray-400",
  };

  const statusLabels: Record<string, string> = {
    pending: "Pendente",
    paid: "Pago",
    processing: "Processando",
    shipped: "Enviado",
    delivered: "Entregue",
    cancelled: "Cancelado",
    refunded: "Reembolsado",
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-serif font-bold text-white mb-8">Minha Conta</h1>

      {/* Profile card */}
      <div className="card-dark p-6 mb-8">
        <h2 className="text-lg font-semibold text-gray-200 mb-4">Perfil</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-gray-500 uppercase">Nome</label>
            <p className="text-gray-200">{profile?.full_name || "—"}</p>
          </div>
          <div>
            <label className="text-xs text-gray-500 uppercase">Email</label>
            <p className="text-gray-200">{user.email}</p>
          </div>
          <div>
            <label className="text-xs text-gray-500 uppercase">Telefone</label>
            <p className="text-gray-200">{profile?.phone || "—"}</p>
          </div>
          <div>
            <label className="text-xs text-gray-500 uppercase">Membro desde</label>
            <p className="text-gray-200">
              {new Date(user.created_at).toLocaleDateString("pt-BR")}
            </p>
          </div>
        </div>
      </div>

      {/* Orders */}
      <div className="card-dark p-6">
        <h2 className="text-lg font-semibold text-gray-200 mb-4">Meus Pedidos</h2>
        {orders && orders.length > 0 ? (
          <div className="space-y-3">
            {orders.map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between py-3 border-b border-[#1a1a1a] last:border-0"
              >
                <div>
                  <p className="text-sm font-medium text-gray-200">
                    Pedido #{order.id.slice(-8).toUpperCase()}
                  </p>
                  <p className="text-xs text-gray-500">
                    {new Date(order.created_at).toLocaleDateString("pt-BR")} ·{" "}
                    {order.order_items?.length || 0} item(s)
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-yellow-400">
                    R$ {order.total.toFixed(2).replace(".", ",")}
                  </p>
                  <p className={`text-xs font-medium ${statusColors[order.status] || "text-gray-400"}`}>
                    {statusLabels[order.status] || order.status}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-sm">Você ainda não fez nenhum pedido.</p>
        )}
      </div>
    </div>
  );
}
