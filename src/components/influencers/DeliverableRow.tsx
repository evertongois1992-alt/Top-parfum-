'use client';

import { X } from 'lucide-react';
import { Platform, PLATFORMS, CONTENT_TYPES } from '@/lib/types';

export interface DeliverableFormData {
  id?: string;
  platform: Platform;
  content_type: string;
  quantity: number;
  description: string;
}

interface Props {
  deliverable: DeliverableFormData;
  index: number;
  onChange: (index: number, data: DeliverableFormData) => void;
  onRemove: (index: number) => void;
}

export default function DeliverableRow({ deliverable, index, onChange, onRemove }: Props) {
  const contentTypes = CONTENT_TYPES[deliverable.platform] || [];

  return (
    <div className="flex flex-wrap items-start gap-3 rounded-lg border border-border-primary bg-bg-primary p-3">
      <div className="w-full sm:w-auto sm:flex-1">
        <label className="mb-1 block text-xs text-text-secondary">Plataforma</label>
        <select
          value={deliverable.platform}
          onChange={(e) => {
            const newPlatform = e.target.value as Platform;
            const newTypes = CONTENT_TYPES[newPlatform];
            onChange(index, {
              ...deliverable,
              platform: newPlatform,
              content_type: newTypes[0] || '',
            });
          }}
          className="w-full rounded-lg border border-border-primary bg-bg-secondary px-3 py-2 text-sm text-text-primary outline-none focus:border-accent"
        >
          {PLATFORMS.map((p) => (
            <option key={p.value} value={p.value}>{p.label}</option>
          ))}
        </select>
      </div>

      <div className="w-full sm:w-auto sm:flex-1">
        <label className="mb-1 block text-xs text-text-secondary">Tipo de conteúdo</label>
        <select
          value={deliverable.content_type}
          onChange={(e) => onChange(index, { ...deliverable, content_type: e.target.value })}
          className="w-full rounded-lg border border-border-primary bg-bg-secondary px-3 py-2 text-sm text-text-primary outline-none focus:border-accent"
        >
          {contentTypes.map((ct) => (
            <option key={ct} value={ct}>{ct}</option>
          ))}
        </select>
      </div>

      <div className="w-20">
        <label className="mb-1 block text-xs text-text-secondary">Qtd</label>
        <input
          type="number"
          min={1}
          value={deliverable.quantity}
          onChange={(e) => onChange(index, { ...deliverable, quantity: Math.max(1, parseInt(e.target.value) || 1) })}
          className="w-full rounded-lg border border-border-primary bg-bg-secondary px-3 py-2 text-sm text-text-primary outline-none focus:border-accent"
        />
      </div>

      <div className="flex-1 min-w-[150px]">
        <label className="mb-1 block text-xs text-text-secondary">Descrição (opcional)</label>
        <input
          type="text"
          value={deliverable.description}
          onChange={(e) => onChange(index, { ...deliverable, description: e.target.value })}
          placeholder="Ex: mínimo 60s com link na bio"
          className="w-full rounded-lg border border-border-primary bg-bg-secondary px-3 py-2 text-sm text-text-primary outline-none focus:border-accent placeholder:text-text-muted"
        />
      </div>

      <button
        type="button"
        onClick={() => onRemove(index)}
        className="mt-6 flex h-9 w-9 items-center justify-center rounded-lg text-error hover:bg-error/10 transition-colors"
      >
        <X size={18} />
      </button>
    </div>
  );
}
