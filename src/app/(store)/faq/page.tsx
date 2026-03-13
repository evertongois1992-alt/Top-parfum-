"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

const faqs = [
  {
    q: "Os produtos são originais?",
    a: "Sim! Todos os produtos da Top Parfum são 100% originais e importados diretamente dos fabricantes ou distribuidores autorizados.",
  },
  {
    q: "Qual o prazo de entrega?",
    a: "Para a maioria das cidades, entregamos em 3 a 7 dias úteis. Para regiões mais remotas, pode levar de 7 a 15 dias úteis.",
  },
  {
    q: "Posso rastrear meu pedido?",
    a: "Sim! Assim que seu pedido for despachado, você receberá o código de rastreio por email. Você também pode rastrear em nosso site.",
  },
  {
    q: "Quais são as formas de pagamento?",
    a: "Aceitamos cartão de crédito (em até 12x sem juros), débito, PIX e boleto bancário.",
  },
  {
    q: "Como funciona a política de devolução?",
    a: "Você tem até 7 dias após o recebimento para solicitar a devolução do produto por qualquer motivo, conforme o CDC.",
  },
  {
    q: "Vocês entregam para todo o Brasil?",
    a: "Sim! Entregamos para todos os estados brasileiros via Correios. Para compras acima de R$ 299, o frete é grátis.",
  },
  {
    q: "Como funciona a Consultora Virtual?",
    a: "Nossa consultora é um assistente de IA que te ajuda a encontrar o perfume ideal com base no seu perfil, ocasião e preferências.",
  },
];

export default function FaqPage() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-serif font-bold text-white mb-2 text-center">
        Perguntas Frequentes
      </h1>
      <p className="text-gray-400 text-center mb-10">Tire suas principais dúvidas</p>

      <div className="space-y-2">
        {faqs.map((faq, i) => (
          <div key={i} className="card-dark overflow-hidden">
            <button
              onClick={() => setOpen(open === i ? null : i)}
              className="w-full flex items-center justify-between px-5 py-4 text-left"
            >
              <span className="text-sm font-medium text-gray-200">{faq.q}</span>
              {open === i ? (
                <ChevronUp size={16} className="text-yellow-400 shrink-0" />
              ) : (
                <ChevronDown size={16} className="text-gray-500 shrink-0" />
              )}
            </button>
            {open === i && (
              <div className="px-5 pb-4 text-sm text-gray-400 border-t border-[#2a2a2a] pt-3">
                {faq.a}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
