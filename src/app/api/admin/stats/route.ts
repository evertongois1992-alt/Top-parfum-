import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || !["admin", "editor"].includes(profile.role)) {
    return NextResponse.json({ error: "Sem permissão" }, { status: 403 });
  }

  const today = new Date();
  const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate()).toISOString();
  const startOfWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1).toISOString();

  const [ordersToday, ordersWeek, ordersMonth, lowStock, pendingReviews, totalProducts] =
    await Promise.all([
      supabase.from("orders").select("total").gte("created_at", startOfDay).eq("status", "paid"),
      supabase.from("orders").select("total").gte("created_at", startOfWeek).eq("status", "paid"),
      supabase.from("orders").select("total").gte("created_at", startOfMonth).eq("status", "paid"),
      supabase.from("products").select("id, name, stock").lte("stock", 5).eq("is_active", true),
      supabase.from("reviews").select("id", { count: "exact" }).eq("is_approved", false),
      supabase.from("products").select("id", { count: "exact" }).eq("is_active", true),
    ]);

  const sum = (orders: { total: number }[] | null) =>
    (orders || []).reduce((acc, o) => acc + (o.total || 0), 0);

  return NextResponse.json({
    revenue: {
      today: sum(ordersToday.data),
      week: sum(ordersWeek.data),
      month: sum(ordersMonth.data),
    },
    orders: {
      today: ordersToday.data?.length || 0,
      week: ordersWeek.data?.length || 0,
      month: ordersMonth.data?.length || 0,
    },
    low_stock: lowStock.data || [],
    pending_reviews: pendingReviews.count || 0,
    total_products: totalProducts.count || 0,
  });
}
