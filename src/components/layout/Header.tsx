"use client";

import Link from "next/link";
import { useState } from "react";
import { Search, ShoppingCart, User, Menu, X, Heart } from "lucide-react";
import { useCartStore } from "@/store/cartStore";

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const itemCount = useCartStore((s) => s.getItemCount());

  return (
    <header className="sticky top-0 z-50 bg-[#0d0d0d]/95 backdrop-blur-sm border-b border-[#2a2a2a]">
      {/* Top bar */}
      <div className="bg-[#111] text-center py-1.5 text-xs text-gray-400 border-b border-[#222]">
        🚚 Frete grátis nas compras acima de R$ 299 &nbsp;|&nbsp; Entrega para todo o Brasil
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl font-serif font-bold text-gradient-gold">
              Top Parfum
            </span>
          </Link>

          {/* Nav (desktop) */}
          <nav className="hidden md:flex items-center gap-6 text-sm">
            <Link href="/perfumes" className="text-gray-300 hover:text-yellow-400 transition-colors">
              Perfumes
            </Link>
            <Link href="/perfumes?gender=female" className="text-gray-300 hover:text-yellow-400 transition-colors">
              Femininos
            </Link>
            <Link href="/perfumes?gender=male" className="text-gray-300 hover:text-yellow-400 transition-colors">
              Masculinos
            </Link>
            <Link href="/perfumes?featured=true" className="text-gray-300 hover:text-yellow-400 transition-colors">
              Destaques
            </Link>
            <Link href="/notas" className="text-gray-300 hover:text-yellow-400 transition-colors">
              Notas
            </Link>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <Link
              href="/busca"
              className="p-2 text-gray-400 hover:text-yellow-400 transition-colors rounded-lg hover:bg-[#1a1a1a]"
              aria-label="Buscar"
            >
              <Search size={20} />
            </Link>
            <Link
              href="/conta"
              className="p-2 text-gray-400 hover:text-yellow-400 transition-colors rounded-lg hover:bg-[#1a1a1a]"
              aria-label="Conta"
            >
              <User size={20} />
            </Link>
            <Link
              href="/conta"
              className="p-2 text-gray-400 hover:text-yellow-400 transition-colors rounded-lg hover:bg-[#1a1a1a]"
              aria-label="Lista de desejos"
            >
              <Heart size={20} />
            </Link>
            <Link
              href="/carrinho"
              className="relative p-2 text-gray-400 hover:text-yellow-400 transition-colors rounded-lg hover:bg-[#1a1a1a]"
              aria-label="Carrinho"
            >
              <ShoppingCart size={20} />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-yellow-400 text-black text-xs font-bold rounded-full flex items-center justify-center">
                  {itemCount > 9 ? "9+" : itemCount}
                </span>
              )}
            </Link>
            <button
              className="md:hidden p-2 text-gray-400"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Menu"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#2a2a2a] bg-[#0d0d0d] px-4 py-4">
          <nav className="flex flex-col gap-3 text-sm">
            {[
              { href: "/perfumes", label: "Todos os Perfumes" },
              { href: "/perfumes?gender=female", label: "Femininos" },
              { href: "/perfumes?gender=male", label: "Masculinos" },
              { href: "/perfumes?featured=true", label: "Destaques" },
              { href: "/notas", label: "Notas Olfativas" },
              { href: "/sobre", label: "Sobre" },
            ].map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="py-2 px-3 rounded-lg text-gray-300 hover:bg-[#1a1a1a] hover:text-yellow-400 transition-colors"
                onClick={() => setMobileOpen(false)}
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
