import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { TrendingUp, ShoppingBag, Package, AlertTriangle, Star } from "lucide-react";

export default async function AdminDashboard() {
  const supabase = await createClient();

  const today = new Date();
  const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate()).toISOString();
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1).toISOString();

  const [ordersToday, ordersMonth, recentOrders, lowStock, pendingReviews] = await Promise.all([
    supabase.from("orders").select("total").gte("created_at", startOfDay).eq("status", "paid"),
    supabase.from("orders").select("total").gte("created_at", startOfMonth).eq("status", "paid"),
    supabase.from("orders").select("id, customer_name, total, status, created_at").order("created_at", { ascending: false }).limit(8),
    supabase.from("products").select("id, name, stock, image_url").lte("stock", 5).eq("is_active", true).order("stock"),
    supabase.from("reviews").select("id", { count: "exact" }).eq("is_approved", false),
  ]);

  const revenueToday = (ordersToday.data || []).reduce((acc, o) => acc + o.total, 0);
  const revenueMonth = (ordersMonth.data || []).reduce((acc, o) => acc + o.total, 0);

  const statusColors: Record<string, string> = {
    pending: "text-yellow-400 bg-yellow-400/10",
    paid: "text-blue-400 bg-blue-400/10",
    processing: "text-purple-400 bg-purple-400/10",
    shipped: "text-cyan-400 bg-cyan-400/10",
    delivered: "text-green-400 bg-green-400/10",
    cancelled: "text-red-400 bg-red-400/10",
  };

  const statusLabels: Record<string, string> = {
    pending: "Pendente",
    paid: "Pago",
    processing: "Processando",
    shipped: "Enviado",
    delivered: "Entregue",
    cancelled: "Cancelado",
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-sm text-gray-400 mt-1">
          {today.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          {
            label: "Receita Hoje",
            value: `R$ ${revenueToday.toFixed(2).replace(".", ",")}`,
            sub: `${ordersToday.data?.length || 0} pedidos`,
            icon: <TrendingUp size={20} />,
            color: "text-yellow-400",
          },
          {
            label: "Receita Mês",
            value: `R$ ${revenueMonth.toFixed(2).replace(".", ",")}`,
            sub: `${ordersMonth.data?.length || 0} pedidos`,
            icon: <ShoppingBag size={20} />,
            color: "text-blue-400",
          },
          {
            label: "Estoque Baixo",
            value: String(lowStock.data?.length || 0),
            sub: "produtos",
            icon: <Package size={20} />,
            color: "text-red-400",
          },
          {
            label: "Avaliações",
            value: String(pendingReviews.count || 0),
            sub: "pendentes",
            icon: <Star size={20} />,
            color: "text-purple-400",
          },
        ].map((stat) => (
          <div key={stat.label} className="card-dark p-5">
            <div className={`mb-3 ${stat.color}`}>{stat.icon}</div>
            <p className="text-2xl font-bold text-white">{stat.value}</p>
            <p className="text-xs text-gray-500 mt-1">{stat.label}</p>
            <p className="text-xs text-gray-600">{stat.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent orders */}
        <div className="lg:col-span-2 card-dark p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-200">Pedidos Recentes</h2>
            <Link href="/admin/pedidos" className="text-xs text-yellow-400 hover:underline">
              Ver todos
            </Link>
          </div>
          <div className="space-y-2">
            {recentOrders.data?.map((order) => (
              <div key={order.id} className="flex items-center justify-between py-2 border-b border-[#1a1a1a] last:border-0">
                <div>
                  <p className="text-sm text-gray-200">{order.customer_name || "Cliente"}</p>
                  <p className="text-xs text-gray-500">
                    #{order.id.slice(-8).toUpperCase()} ·{" "}
                    {new Date(order.created_at).toLocaleDateString("pt-BR")}
                  </p>
                </div>
                <div className="text-right flex items-center gap-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[order.status] || "text-gray-400 bg-gray-400/10"}`}>
                    {statusLabels[order.status] || order.status}
                  </span>
                  <span className="text-sm font-semibold text-yellow-400">
                    R$ {order.total.toFixed(2).replace(".", ",")}
                  </span>
                </div>
              </div>
            ))}
            {(!recentOrders.data || recentOrders.data.length === 0) && (
              <p className="text-sm text-gray-500 text-center py-4">Nenhum pedido ainda</p>
            )}
          </div>
        </div>

        {/* Low stock */}
        <div className="card-dark p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-200">
              <AlertTriangle size={14} className="inline text-red-400 mr-1" />
              Estoque Baixo
            </h2>
            <Link href="/admin/produtos" className="text-xs text-yellow-400 hover:underline">
              Gerenciar
            </Link>
          </div>
          <div className="space-y-2">
            {lowStock.data?.map((p) => (
              <div key={p.id} className="flex items-center justify-between py-1.5">
                <p className="text-xs text-gray-300 truncate flex-1">{p.name}</p>
                <span className={`text-xs font-bold ml-2 ${p.stock === 0 ? "text-red-400" : "text-yellow-400"}`}>
                  {p.stock === 0 ? "Esgotado" : `${p.stock} un.`}
                </span>
              </div>
            ))}
            {(!lowStock.data || lowStock.data.length === 0) && (
              <p className="text-sm text-gray-500 text-center py-4">Tudo em estoque! 🎉</p>
            )}
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
        {[
          { href: "/admin/importar", label: "Importar Fragrantica", emoji: "🌸" },
          { href: "/admin/produtos", label: "Adicionar Produto", emoji: "➕" },
          { href: "/admin/pedidos", label: "Ver Pedidos", emoji: "📦" },
          { href: "/admin/analytics", label: "Analytics", emoji: "📊" },
        ].map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="card-dark p-4 text-center hover:border-yellow-400/50 transition-colors rounded-xl"
          >
            <div className="text-2xl mb-2">{action.emoji}</div>
            <p className="text-xs text-gray-300 font-medium">{action.label}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
