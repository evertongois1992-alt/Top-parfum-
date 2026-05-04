'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import InfluencerForm from '@/components/influencers/InfluencerForm';

export default function NewInfluencerPage() {
  return (
    <div>
      <div className="mb-6">
        <Link
          href="/influencers"
          className="mb-4 inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-text-primary transition-colors"
        >
          <ArrowLeft size={16} />
          Voltar para influenciadores
        </Link>
        <h1 className="text-2xl font-bold text-text-primary">Cadastrar Influenciador</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Preencha os dados do influenciador e seus entregáveis contratuais.
        </p>
      </div>

      <div className="rounded-xl border border-border-primary bg-bg-secondary p-6">
        <InfluencerForm />
      </div>
    </div>
  );
}
