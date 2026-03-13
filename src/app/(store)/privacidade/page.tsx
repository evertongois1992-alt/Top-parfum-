import type { Metadata } from "next";

export const metadata: Metadata = { title: "Política de Privacidade" };

export default function PrivacidadePage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-serif font-bold text-white mb-8">Política de Privacidade</h1>
      <div className="space-y-6 text-gray-300 leading-relaxed text-sm">
        <section>
          <h2 className="text-lg font-semibold text-gray-100 mb-2">Coleta de Dados</h2>
          <p>Coletamos informações necessárias para processar seus pedidos, como nome, endereço, email e dados de pagamento.</p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-gray-100 mb-2">Uso dos Dados</h2>
          <p>Seus dados são utilizados exclusivamente para processar pedidos, enviar confirmações e melhorar sua experiência de compra.</p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-gray-100 mb-2">Segurança</h2>
          <p>Utilizamos criptografia SSL e as melhores práticas de segurança para proteger suas informações.</p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-gray-100 mb-2">Compartilhamento</h2>
          <p>Não vendemos seus dados a terceiros. Compartilhamos apenas com parceiros de entrega e processadores de pagamento.</p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-gray-100 mb-2">Seus Direitos (LGPD)</h2>
          <p>Você pode solicitar acesso, correção ou exclusão dos seus dados a qualquer momento através do nosso suporte.</p>
        </section>
      </div>
    </div>
  );
}
