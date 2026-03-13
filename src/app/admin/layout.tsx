import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  Tag,
  Sparkles,
  BarChart2,
  Download,
  LogOut,
} from "lucide-react";

const navLinks = [
  { href: "/admin", label: "Dashboard", icon: <LayoutDashboard size={16} /> },
  { href: "/admin/produtos", label: "Produtos", icon: <Package size={16} /> },
  { href: "/admin/pedidos", label: "Pedidos", icon: <ShoppingBag size={16} /> },
  { href: "/admin/clientes", label: "Clientes", icon: <Users size={16} /> },
  { href: "/admin/marcas", label: "Marcas", icon: <Tag size={16} /> },
  { href: "/admin/cupons", label: "Cupons", icon: <Sparkles size={16} /> },
  { href: "/admin/analytics", label: "Analytics", icon: <BarChart2 size={16} /> },
  { href: "/admin/importar", label: "Importar", icon: <Download size={16} /> },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex bg-[#0a0a0a]">
      {/* Sidebar */}
      <aside className="w-56 bg-[#0d0d0d] border-r border-[#1a1a1a] flex flex-col">
        <div className="p-5 border-b border-[#1a1a1a]">
          <Link href="/admin" className="text-lg font-serif font-bold text-gradient-gold">
            Top Parfum
          </Link>
          <p className="text-xs text-gray-500 mt-0.5">Admin</p>
        </div>

        <nav className="flex-1 p-3 space-y-0.5">
          {navLinks.map(({ href, label, icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-gray-400 hover:bg-[#1a1a1a] hover:text-gray-100 transition-colors"
            >
              <span className="text-gray-500">{icon}</span>
              {label}
            </Link>
          ))}
        </nav>

        <div className="p-3 border-t border-[#1a1a1a]">
          <Link
            href="/"
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-gray-500 hover:text-gray-300 transition-colors"
          >
            <LogOut size={14} /> Ver loja
          </Link>
        </div>
      </aside>

      {/* Content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}
