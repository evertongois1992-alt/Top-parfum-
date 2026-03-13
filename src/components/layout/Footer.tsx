import Link from "next/link";
import { Instagram, Facebook, Twitter } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#0a0a0a] border-t border-[#1a1a1a] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <h3 className="text-xl font-serif font-bold text-gradient-gold mb-3">
              Top Parfum
            </h3>
            <p className="text-sm text-gray-400 mb-4 leading-relaxed">
              Perfumes premium importados e nacionais com entrega para todo o Brasil.
            </p>
            <div className="flex gap-3">
              <a href="#" className="text-gray-500 hover:text-yellow-400 transition-colors">
                <Instagram size={18} />
              </a>
              <a href="#" className="text-gray-500 hover:text-yellow-400 transition-colors">
                <Facebook size={18} />
              </a>
              <a href="#" className="text-gray-500 hover:text-yellow-400 transition-colors">
                <Twitter size={18} />
              </a>
            </div>
          </div>

          {/* Products */}
          <div>
            <h4 className="text-sm font-semibold text-gray-200 mb-4 uppercase tracking-wider">Perfumes</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              {[
                { href: "/perfumes?gender=female", label: "Femininos" },
                { href: "/perfumes?gender=male", label: "Masculinos" },
                { href: "/perfumes?gender=unisex", label: "Unissex" },
                { href: "/perfumes?featured=true", label: "Destaques" },
                { href: "/perfumes?sale=true", label: "Promoções" },
                { href: "/notas", label: "Por Notas" },
              ].map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className="hover:text-yellow-400 transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Help */}
          <div>
            <h4 className="text-sm font-semibold text-gray-200 mb-4 uppercase tracking-wider">Ajuda</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              {[
                { href: "/faq", label: "Perguntas Frequentes" },
                { href: "/rastrear-pedido", label: "Rastrear Pedido" },
                { href: "/trocas", label: "Trocas e Devoluções" },
                { href: "/como-comprar", label: "Como Comprar" },
              ].map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className="hover:text-yellow-400 transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-sm font-semibold text-gray-200 mb-4 uppercase tracking-wider">Empresa</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              {[
                { href: "/sobre", label: "Sobre Nós" },
                { href: "/privacidade", label: "Privacidade" },
                { href: "/termos", label: "Termos de Uso" },
              ].map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className="hover:text-yellow-400 transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-[#1a1a1a] mt-10 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-gray-500">
            © {new Date().getFullYear()} Top Parfum. Todos os direitos reservados.
          </p>
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <span>Pagamentos seguros</span>
            <div className="flex gap-2">
              {["Visa", "Master", "Pix", "Boleto"].map((m) => (
                <span key={m} className="px-2 py-0.5 bg-[#1a1a1a] rounded text-gray-400">
                  {m}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
