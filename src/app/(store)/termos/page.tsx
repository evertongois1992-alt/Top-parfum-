import type { Metadata } from "next";

export const metadata: Metadata = { title: "Termos de Uso" };

export default function TermosPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-serif font-bold text-white mb-8">Termos de Uso</h1>
      <div className="space-y-6 text-gray-300 leading-relaxed text-sm">
        <section>
          <h2 className="text-lg font-semibold text-gray-100 mb-2">1. Aceitação dos Termos</h2>
          <p>Ao acessar e utilizar o site da Top Parfum, você concorda com estes Termos de Uso.</p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-gray-100 mb-2">2. Produtos</h2>
          <p>Todos os produtos vendidos pela Top Parfum são 100% originais e importados legalmente.</p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-gray-100 mb-2">3. Pagamentos</h2>
          <p>Aceitamos cartão de crédito, débito, PIX e boleto bancário. Todos os pagamentos são processados de forma segura.</p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-gray-100 mb-2">4. Entregas</h2>
          <p>Os prazos de entrega variam de acordo com a região. Entregamos para todo o Brasil via Correios.</p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-gray-100 mb-2">5. Devoluções</h2>
          <p>Aceitamos devoluções em até 7 dias após o recebimento, conforme o Código de Defesa do Consumidor.</p>
        </section>
      </div>
    </div>
  );
}
