import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Notas Olfativas",
  description: "Explore perfumes por nota olfativa. Encontre fragrâncias com suas notas favoritas.",
};

export default async function NotasPage() {
  const supabase = await createClient();

  // Get notes with product counts
  const { data: notes } = await supabase
    .from("notes")
    .select("*, product_notes(count)")
    .order("name");

  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  const notesByLetter: Record<string, typeof notes> = {};
  (notes || []).forEach((n) => {
    const letter = n.name[0].toUpperCase();
    if (!notesByLetter[letter]) notesByLetter[letter] = [];
    notesByLetter[letter]!.push(n);
  });

  const usedLetters = Object.keys(notesByLetter).sort();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-serif font-bold text-white mb-2">Notas Olfativas</h1>
      <p className="text-gray-400 mb-8">Explore nossa coleção por nota</p>

      {/* Alphabet nav */}
      <div className="flex flex-wrap gap-1 mb-8">
        {alphabet.map((l) => (
          <a
            key={l}
            href={`#${l}`}
            className={`px-2 py-1 rounded text-sm transition-colors ${
              usedLetters.includes(l)
                ? "text-yellow-400 hover:bg-yellow-400/10"
                : "text-gray-600 cursor-default"
            }`}
          >
            {l}
          </a>
        ))}
      </div>

      {/* Notes grouped by letter */}
      <div className="space-y-8">
        {usedLetters.map((letter) => (
          <div key={letter} id={letter}>
            <h2 className="text-lg font-bold text-yellow-400 mb-3 border-b border-[#1a1a1a] pb-2">
              {letter}
            </h2>
            <div className="flex flex-wrap gap-2">
              {notesByLetter[letter]?.map((note) => (
                <Link
                  key={note.id}
                  href={`/notas/${note.slug}`}
                  className="note-chip"
                >
                  {note.name}
                  {note.product_notes?.[0]?.count > 0 && (
                    <span className="ml-1.5 text-xs text-gray-500">
                      ({note.product_notes[0].count})
                    </span>
                  )}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>

      {(!notes || notes.length === 0) && (
        <div className="text-center py-20 text-gray-500">
          <p className="text-4xl mb-4">🌸</p>
          <p>Nenhuma nota cadastrada ainda.</p>
        </div>
      )}
    </div>
  );
}
