"use client";

import { useState } from "react";
import { Search } from "lucide-react";

export default function RastrearPedidoPage() {
  const [orderId, setOrderId] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ tracking_code?: string; status?: string } | null>(null);
  const [error, setError] = useState("");

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch(`/api/orders/${orderId}?email=${encodeURIComponent(email)}`);
      if (!res.ok) throw new Error("Pedido não encontrado");
      const data = await res.json();
      setResult(data);
    } catch {
      setError("Pedido não encontrado. Verifique o número e o e-mail.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-16">
      <h1 className="text-3xl font-serif font-bold text-white mb-2 text-center">
        Rastrear Pedido
      </h1>
      <p className="text-gray-400 text-center mb-8">
        Digite o número do pedido e o email utilizado na compra
      </p>

      <form onSubmit={handleSearch} className="card-dark p-6 space-y-4">
        <div>
          <label className="block text-sm text-gray-400 mb-1">Número do Pedido</label>
          <input
            type="text"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            className="input-dark"
            placeholder="Ex: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
            required
          />
        </div>
        <div>
          <label className="block text-sm text-gray-400 mb-1">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-dark"
            placeholder="seu@email.com"
            required
          />
        </div>
        {error && <p className="text-red-400 text-sm">{error}</p>}
        <button type="submit" disabled={loading} className="btn-gold w-full">
          <Search size={16} /> {loading ? "Buscando..." : "Rastrear"}
        </button>
      </form>

      {result && (
        <div className="card-dark p-6 mt-6">
          <p className="text-sm text-gray-400 mb-2">Status: <strong className="text-yellow-400">{result.status}</strong></p>
          {result.tracking_code ? (
            <>
              <p className="text-sm text-gray-400 mb-1">Código de rastreio:</p>
              <a
                href={`https://rastreamento.correios.com.br/app/index.php?objetos=${result.tracking_code}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-yellow-400 hover:underline text-sm"
              >
                {result.tracking_code}
              </a>
            </>
          ) : (
            <p className="text-sm text-gray-500">Código de rastreio ainda não disponível.</p>
          )}
        </div>
      )}
    </div>
  );
}
