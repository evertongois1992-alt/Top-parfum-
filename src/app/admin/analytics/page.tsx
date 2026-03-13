import { createClient } from "@/lib/supabase/server";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Analytics - Admin" };

export default async function AnalyticsAdmin() {
  const supabase = await createClient();

  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - (5 - i));
    return { year: d.getFullYear(), month: d.getMonth() + 1, label: d.toLocaleDateString("pt-BR", { month: "short", year: "2-digit" }) };
  });

  // Revenue by month
  const monthlyData = await Promise.all(
    months.map(async ({ year, month, label }) => {
      const start = new Date(year, month - 1, 1).toISOString();
      const end = new Date(year, month, 0, 23, 59, 59).toISOString();
      const { data } = await supabase
        .from("orders")
        .select("total")
        .eq("status", "paid")
        .gte("created_at", start)
        .lte("created_at", end);
      const revenue = (data || []).reduce((acc, o) => acc + o.total, 0);
      return { label, revenue, orders: data?.length || 0 };
    })
  );

  const maxRevenue = Math.max(...monthlyData.map((m) => m.revenue), 1);

  // Top products
  const { data: topProducts } = await supabase
    .from("order_items")
    .select("product_name, total_price")
    .limit(100);

  const productRevenue: Record<string, number> = {};
  (topProducts || []).forEach((item) => {
    productRevenue[item.product_name] = (productRevenue[item.product_name] || 0) + item.total_price;
  });

  const topList = Object.entries(productRevenue)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-white mb-6">Analytics</h1>

      {/* Revenue chart */}
      <div className="card-dark p-5 mb-6">
        <h2 className="text-sm font-semibold text-gray-300 mb-5">Receita (últimos 6 meses)</h2>
        <div className="flex items-end gap-3 h-48">
          {monthlyData.map((m) => {
            const barHeight = maxRevenue > 0 ? Math.round((m.revenue / maxRevenue) * 100) : 0;
            return (
              <div key={m.label} className="flex-1 flex flex-col items-center gap-1">
                <p className="text-xs font-semibold text-yellow-400">
                  {m.revenue > 0 ? `R$ ${m.revenue.toFixed(0)}` : "—"}
                </p>
                <div className="w-full flex items-end h-36">
                  <div
                    className="w-full rounded-t-sm bg-gradient-to-t from-yellow-600 to-yellow-400 transition-all"
                    style={{ height: `${Math.max(barHeight, m.revenue > 0 ? 4 : 0)}%` }}
                  />
                </div>
                <p className="text-xs text-gray-500">{m.label}</p>
                <p className="text-xs text-gray-600">{m.orders} ped.</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Top products */}
      <div className="card-dark p-5">
        <h2 className="text-sm font-semibold text-gray-300 mb-4">Top Produtos por Receita</h2>
        {topList.length === 0 ? (
          <p className="text-gray-500 text-sm">Nenhum dado disponível</p>
        ) : (
          <div className="space-y-3">
            {topList.map(([name, revenue], i) => (
              <div key={name} className="flex items-center gap-3">
                <span className="text-xs text-gray-500 w-5">{i + 1}.</span>
                <div className="flex-1">
                  <p className="text-sm text-gray-200 truncate">{name}</p>
                </div>
                <span className="text-sm font-semibold text-yellow-400">
                  R$ {revenue.toFixed(2).replace(".", ",")}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
