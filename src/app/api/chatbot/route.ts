import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { createClient } from "@/lib/supabase/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(request: NextRequest) {
  try {
    const { message, history = [] } = await request.json();

    // Get product catalog for context
    const supabase = await createClient();
    const { data: products } = await supabase
      .from("products_with_rating")
      .select("name, brand_name, gender, family_name, price, stock")
      .eq("is_active", true)
      .limit(30);

    const productList = (products || [])
      .map(
        (p) =>
          `- ${p.name} (${p.brand_name}) | ${p.gender} | ${p.family_name} | R$ ${Number(p.price).toFixed(2)} | ${p.stock > 0 ? "Em estoque" : "Indisponível"}`
      )
      .join("\n");

    const systemPrompt = `Você é uma consultora especialista em perfumaria da loja Top Parfum.
Seu papel é ajudar os clientes a encontrar o perfume perfeito para seu perfil e ocasião.

Catálogo atual:
${productList || "Nenhum produto disponível no momento."}

Diretrizes:
- Seja calorosa, elegante e consultiva
- Faça perguntas para entender preferências (ocasião, gênero, família olfativa favorita, orçamento)
- Recomende produtos do catálogo quando possível
- Use linguagem elegante e entusiasmada sobre perfumes
- Responda sempre em português brasileiro
- Limite suas respostas a 3-4 parágrafos`;

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({
        reply: "Olá! Sou a consultora virtual da Top Parfum. No momento estou em manutenção, mas nossa equipe adoraria te ajudar! Entre em contato pelo WhatsApp ou email. 💛",
      });
    }

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const formattedHistory = [
      {
        role: "user",
        parts: [{ text: systemPrompt }],
      },
      {
        role: "model",
        parts: [{ text: "Olá! Sou a consultora virtual da Top Parfum. Estou aqui para te ajudar a encontrar a fragrância perfeita! 🌸" }],
      },
      ...history.map((msg: { role: string; content: string }) => ({
        role: msg.role === "assistant" ? "model" : "user",
        parts: [{ text: msg.content }],
      })),
    ];

    const chat = model.startChat({ history: formattedHistory });
    const result = await chat.sendMessage(message);
    const reply = result.response.text();

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("Chatbot error:", error);
    return NextResponse.json(
      { reply: "Desculpe, tive um problema. Tente novamente em instantes!" },
      { status: 200 }
    );
  }
}
