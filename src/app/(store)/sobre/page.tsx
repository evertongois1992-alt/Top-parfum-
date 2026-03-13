import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sobre Nós",
  description: "Conheça a Top Parfum, sua loja de perfumes premium com entrega para todo o Brasil.",
};

export default function SobrePage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-serif font-bold text-white mb-6">Sobre a Top Parfum</h1>

      <div className="space-y-6 text-gray-300 leading-relaxed">
        <p>
          A <strong className="text-yellow-400">Top Parfum</strong> nasceu da paixão por fragrâncias únicas e da vontade
          de democratizar o acesso a perfumes premium no Brasil. Acreditamos que cada pessoa merece
          uma fragrância que conte a sua história.
        </p>
        <p>
          Nossa curadoria reúne as melhores marcas internacionais e nacionais, desde as maisons
          clássicas até marcas nicho que desafiam os sentidos. Cada perfume em nosso catálogo é
          criteriosamente selecionado pela nossa equipe de especialistas.
        </p>
        <div className="card-dark p-6 border-yellow-400/20">
          <h2 className="text-xl font-serif font-bold text-white mb-4">Nossos Valores</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { icon: "✨", title: "Autenticidade", desc: "100% originais, garantidos" },
              { icon: "🚚", title: "Agilidade", desc: "Entrega rápida para todo Brasil" },
              { icon: "💛", title: "Excelência", desc: "Atendimento premium sempre" },
            ].map((v) => (
              <div key={v.title} className="text-center">
                <div className="text-3xl mb-2">{v.icon}</div>
                <h3 className="font-semibold text-gray-100 mb-1">{v.title}</h3>
                <p className="text-sm text-gray-400">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
        <p>
          Trabalhamos com fornecedores certificados e importamos diretamente dos fabricantes,
          garantindo a autenticidade de cada produto. Sua satisfação é nossa maior conquista.
        </p>
      </div>
    </div>
  );
}
