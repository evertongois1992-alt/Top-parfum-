import type { Metadata } from 'next';
import './globals.css';
import Sidebar from '@/components/layout/Sidebar';
import { Toaster } from 'sonner';

export const metadata: Metadata = {
  title: {
    default: 'InfluManager — Gestão de Influenciadores',
    template: '%s | InfluManager',
  },
  description: 'Sistema de gestão de influenciadores e geração de propostas de marketing.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="antialiased bg-bg-primary text-text-primary">
        <Sidebar />
        <main className="min-h-screen pb-20 md:pb-0 md:pl-[240px] transition-all duration-300">
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </div>
        </main>
        <Toaster
          theme="dark"
          position="top-right"
          toastOptions={{
            style: {
              background: '#1a1a1a',
              border: '1px solid #2a2a2a',
              color: '#f0f0f0',
            },
          }}
        />
      </body>
    </html>
  );
}
