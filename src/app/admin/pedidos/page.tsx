import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Pedidos - Admin" };

interface PageProps {
  searchParams: Promise<{ status?: string; page?: string; search?: string; date?: string }>;
}

export default async function PedidosAdmin({ searchParams }: PageProps) {
  const { status, page: pageStr, search, date } = await searchParams;
  const supabase = await createClient();
  const page = Math.max(1, parseInt(pageStr || "1"));
  const pageSize = 20;

  let query = supabase
    .from("orders")
    .select("id, customer_name, customer_email, total, status, payment_method, created_at, order_items(count)")
    .order("created_at", { ascending: false })
    .range((page - 1) * pageSize, page * pageSize - 1);

  if (status) query = query.eq("status", status);

  if (search) {
    query = query.or(`customer_name.ilike.%${search}%,customer_email.ilike.%${search}%`);
  }

  if (date) {
    const start = `${date}T00:00:00`;
    const end = `${date}T23:59:59`;
    query = query.gte("created_at", start).lte("created_at", end);
  }

  const { data: orders } = await query;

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
    refunded: "Reembolsado",
  };

  const allStatuses = ["pending", "paid", "processing", "shipped", "delivered", "cancelled"];

  function buildLink(overrides: Record<string, string | undefined>) {
    const params = new URLSearchParams();
    const merged = { status, search, date, page: "1", ...overrides };
    for (const [k, v] of Object.entries(merged)) {
      if (v) params.set(k, v);
    }
    return `/admin/pedidos?${params.toString()}`;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-white mb-5">Pedidos</h1>

      {/* Search + Date */}
      <form method="GET" action="/admin/pedidos" className="flex flex-wrap gap-2 mb-5">
        {status && <input type="hidden" name="status" value={status} />}
        <input
          type="text"
          name="search"
          defaultValue={search || ""}
          placeholder="Buscar por nome ou e-mail..."
          className="bg-[#111] border border-[#2a2a2a] text-gray-200 text-sm rounded-lg px-3 py-2 w-64 focus:outline-none focus:border-yellow-400 placeholder:text-gray-600"
        />
        <input
          type="date"
          name="date"
          defaultValue={date || ""}
          className="bg-[#111] border border-[#2a2a2a] text-gray-200 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-yellow-400"
        />
        <button
          type="submit"
          className="bg-yellow-400 text-black text-sm font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition-colors"
        >
          Buscar
        </button>
        {(search || date) && (
          <Link
            href={buildLink({ search: undefined, date: undefined })}
            className="border border-[#2a2a2a] text-gray-400 text-sm px-4 py-2 rounded-lg hover:border-yellow-400 transition-colors"
          >
            Limpar
          </Link>
        )}
      </form>

      {/* Status filter */}
      <div className="flex flex-wrap gap-2 mb-5">
        <Link
          href={buildLink({ status: undefined })}
          className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
            !status
              ? "bg-yellow-400 text-black border-yellow-400"
              : "border-[#2a2a2a] text-gray-400 hover:border-yellow-400"
          }`}
        >
          Todos
        </Link>
        {allStatuses.map((s) => (
          <Link
            key={s}
            href={buildLink({ status: s })}
            className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
              status === s
                ? "bg-yellow-400 text-black border-yellow-400"
                : "border-[#2a2a2a] text-gray-400 hover:border-yellow-400"
            }`}
          >
            {statusLabels[s]}
          </Link>
        ))}
      </div>

      {/* Active filters summary */}
      {(search || date) && (
        <p className="text-xs text-gray-500 mb-3">
          Filtrando por:{" "}
          {search && <span className="text-yellow-400">"{search}"</span>}
          {search && date && " · "}
          {date && (
            <span className="text-yellow-400">
              {new Date(date + "T12:00:00").toLocaleDateString("pt-BR")}
            </span>
          )}
        </p>
      )}

      {/* Table */}
      <div className="card-dark overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b border-[#2a2a2a]">
            <tr className="text-xs text-gray-500 uppercase">
              <th className="text-left px-4 py-3">Pedido</th>
              <th className="text-left px-4 py-3">Cliente</th>
              <th className="text-left px-4 py-3">Data</th>
              <th className="text-left px-4 py-3">Itens</th>
              <th className="text-left px-4 py-3">Total</th>
              <th className="text-left px-4 py-3">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {orders?.map((order) => (
              <tr key={order.id} className="border-b border-[#1a1a1a] hover:bg-[#111] transition-colors">
                <td className="px-4 py-3 font-mono text-xs text-gray-300">
                  #{order.id.slice(-8).toUpperCase()}
                </td>
                <td className="px-4 py-3">
                  <p className="text-gray-200 text-sm">{order.customer_name || "—"}</p>
                  <p className="text-xs text-gray-500">{order.customer_email}</p>
                </td>
                <td className="px-4 py-3 text-xs text-gray-400">
                  {new Date(order.created_at).toLocaleDateString("pt-BR")}
                </td>
                <td className="px-4 py-3 text-xs text-gray-400">
                  {(order.order_items as unknown as { count: number }[])?.[0]?.count || 0}
                </td>
                <td className="px-4 py-3 font-semibold text-yellow-400">
                  R$ {order.total.toFixed(2).replace(".", ",")}
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[order.status] || "text-gray-400"}`}>
                    {statusLabels[order.status] || order.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <Link href={`/pedido/${order.id}`} className="text-xs text-yellow-400 hover:underline">
                    Ver
                  </Link>
                </td>
              </tr>
            ))}
            {(!orders || orders.length === 0) && (
              <tr>
                <td colSpan={7} className="text-center py-10 text-gray-500">
                  Nenhum pedido encontrado
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex gap-2 mt-4">
        {page > 1 && (
          <Link
            href={buildLink({ page: String(page - 1) })}
            className="btn-outline-gold text-xs px-3 py-1.5"
          >
            Anterior
          </Link>
        )}
        {(orders?.length || 0) === pageSize && (
          <Link
            href={buildLink({ page: String(page + 1) })}
            className="btn-outline-gold text-xs px-3 py-1.5"
          >
            Próxima
          </Link>
        )}
      </div>
    </div>
  );
}
