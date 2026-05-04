'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Users, FileText, BarChart3, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';

const navItems = [
  { href: '/influencers', label: 'Influenciadores', icon: Users, enabled: true },
  { href: '/proposals', label: 'Propostas', icon: FileText, enabled: true },
  { href: '/dashboard', label: 'Dashboard', icon: BarChart3, enabled: true },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <>
      {/* Mobile bottom bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 flex border-t border-border-primary bg-bg-secondary md:hidden">
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.enabled ? item.href : '#'}
              className={cn(
                'flex flex-1 flex-col items-center gap-1 py-3 text-xs transition-colors',
                isActive
                  ? 'text-accent'
                  : item.enabled
                  ? 'text-text-secondary hover:text-text-primary'
                  : 'cursor-not-allowed text-text-muted opacity-50'
              )}
            >
              <item.icon size={20} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Desktop sidebar */}
      <aside
        className={cn(
          'fixed left-0 top-0 z-40 hidden h-screen flex-col border-r border-border-primary bg-bg-secondary transition-all duration-300 md:flex',
          collapsed ? 'w-[72px]' : 'w-[240px]'
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-border-primary px-4">
          {!collapsed && (
            <Link href="/influencers" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-bg-primary font-bold text-sm">
                IM
              </div>
              <span className="font-bold text-text-primary text-lg" style={{ fontFamily: 'Plus Jakarta Sans' }}>
                InfluManager
              </span>
            </Link>
          )}
          {collapsed && (
            <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-bg-primary font-bold text-sm">
              IM
            </div>
          )}
        </div>

        <nav className="flex flex-1 flex-col gap-1 p-3">
          {navItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return item.enabled ? (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all',
                  isActive
                    ? 'bg-accent-muted text-accent'
                    : 'text-text-secondary hover:bg-bg-tertiary hover:text-text-primary'
                )}
              >
                <item.icon size={20} />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            ) : (
              <div
                key={item.href}
                className="flex cursor-not-allowed items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-text-muted opacity-50"
              >
                <item.icon size={20} />
                {!collapsed && (
                  <span className="flex items-center gap-2">
                    {item.label}
                    <span className="rounded bg-bg-tertiary px-1.5 py-0.5 text-[10px]">Em breve</span>
                  </span>
                )}
              </div>
            );
          })}
        </nav>

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center justify-center border-t border-border-primary py-3 text-text-secondary hover:text-text-primary transition-colors"
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </aside>
    </>
  );
}
