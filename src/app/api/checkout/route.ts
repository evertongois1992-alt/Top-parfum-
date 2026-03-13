import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import Stripe from "stripe";
import { MercadoPagoConfig, Preference } from "mercadopago";

interface CheckoutItem {
  product_id: string;
  product_name: string;
  product_image?: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

interface CheckoutPayload {
  items: CheckoutItem[];
  shipping_address: {
    full_name: string;
    street: string;
    number: string;
    complement?: string;
    neighborhood: string;
    city: string;
    state: string;
    zip_code: string;
  };
  shipping_cost: number;
  shipping_method: string;
  coupon_code?: string;
  discount?: number;
  payment_method: "stripe" | "mercadopago" | "pix";
  customer_email: string;
  customer_name: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: CheckoutPayload = await request.json();
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();

    // Validate stock
    for (const item of body.items) {
      const { data: product } = await supabase
        .from("products")
        .select("stock, name")
        .eq("id", item.product_id)
        .single();

      if (!product || product.stock < item.quantity) {
        return NextResponse.json(
          { error: `Produto "${item.product_name}" sem estoque suficiente` },
          { status: 400 }
        );
      }
    }

    const subtotal = body.items.reduce((acc, i) => acc + i.total_price, 0);
    const discount = body.discount || 0;
    const total = subtotal + body.shipping_cost - discount;

    // Create order in DB
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        user_id: user?.id || null,
        status: "pending",
        payment_method: body.payment_method,
        payment_status: "pending",
        subtotal,
        shipping_cost: body.shipping_cost,
        discount,
        total,
        coupon_code: body.coupon_code,
        shipping_address: body.shipping_address,
        shipping_method: body.shipping_method,
        customer_email: body.customer_email,
        customer_name: body.customer_name,
      })
      .select()
      .single();

    if (orderError || !order) {
      return NextResponse.json({ error: "Erro ao criar pedido" }, { status: 500 });
    }

    // Insert order items
    await supabase.from("order_items").insert(
      body.items.map((i) => ({
        order_id: order.id,
        product_id: i.product_id,
        product_name: i.product_name,
        product_image: i.product_image,
        quantity: i.quantity,
        unit_price: i.unit_price,
        total_price: i.total_price,
      }))
    );

    // Decrement stock
    for (const item of body.items) {
      const { data: prod } = await supabase
        .from("products")
        .select("stock")
        .eq("id", item.product_id)
        .single();

      if (prod) {
        await supabase
          .from("products")
          .update({ stock: Math.max(0, prod.stock - item.quantity) })
          .eq("id", item.product_id);
      }
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://topparfum.com.br";

    // Payment method handling
    if (body.payment_method === "stripe" && process.env.STRIPE_SECRET_KEY) {
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        mode: "payment",
        customer_email: body.customer_email,
        line_items: body.items.map((i) => ({
          price_data: {
            currency: "brl",
            product_data: {
              name: i.product_name,
              images: i.product_image ? [i.product_image] : [],
            },
            unit_amount: Math.round(i.unit_price * 100),
          },
          quantity: i.quantity,
        })),
        metadata: { order_id: order.id },
        success_url: `${appUrl}/pedido/${order.id}?success=true`,
        cancel_url: `${appUrl}/carrinho`,
      });

      await supabase.from("orders").update({ payment_id: session.id }).eq("id", order.id);

      return NextResponse.json({ url: session.url, order_id: order.id });
    }

    if (body.payment_method === "mercadopago" && process.env.MERCADOPAGO_ACCESS_TOKEN) {
      const mp = new MercadoPagoConfig({ accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN });
      const preference = new Preference(mp);
      const result = await preference.create({
        body: {
          items: body.items.map((i) => ({
            id: i.product_id,
            title: i.product_name,
            quantity: i.quantity,
            unit_price: i.unit_price,
            currency_id: "BRL",
          })),
          payer: { email: body.customer_email },
          external_reference: order.id,
          back_urls: {
            success: `${appUrl}/pedido/${order.id}?success=true`,
            failure: `${appUrl}/carrinho`,
            pending: `${appUrl}/pedido/${order.id}`,
          },
          auto_return: "approved",
        },
      });

      await supabase.from("orders").update({ payment_id: result.id }).eq("id", order.id);

      return NextResponse.json({ url: result.init_point, order_id: order.id });
    }

    // PIX or fallback
    await supabase.from("orders").update({ payment_id: `PIX-${order.id.slice(-8).toUpperCase()}` }).eq("id", order.id);
    return NextResponse.json({ url: `${appUrl}/pedido/${order.id}`, order_id: order.id });
  } catch (error) {
    console.error("Checkout error:", error);
    return NextResponse.json({ error: "Erro interno no checkout" }, { status: 500 });
  }
}
