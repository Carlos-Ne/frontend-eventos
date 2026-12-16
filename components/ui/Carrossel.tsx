"use client";
// Carrossel de fotos do anúncio (setas, bolinhas e miniaturas), como no Figma.
import { useState } from "react";
import { ImagemResumo } from "@/types/comum";
import { cn } from "@/lib/cn";
import { Moldura } from "./Imagem";

export function Carrossel({ imagens, alt, miniaturas = true }: { imagens: ImagemResumo[]; alt: string; miniaturas?: boolean }) {
  const [atual, setAtual] = useState(0);
  const total = imagens.length;
  const ir = (passo: number) => setAtual((a) => (a + passo + total) % total);

  if (total === 0) return <Moldura alt="Sem foto" className="aspect-[4/3] w-full" />;

  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <Moldura caminho={imagens[atual].url_imagem} alt={`${alt} — foto ${atual + 1} de ${total}`} className="aspect-[4/3] w-full" />
        {total > 1 && (
          <>
            <button
              aria-label="Foto anterior"
              onClick={() => ir(-1)}
              className="absolute left-3 top-1/2 -translate-y-1/2 size-9 rounded-full bg-superficie shadow-suave font-bold cursor-pointer"
            >
              ‹
            </button>
            <button
              aria-label="Próxima foto"
              onClick={() => ir(1)}
              className="absolute right-3 top-1/2 -translate-y-1/2 size-9 rounded-full bg-superficie shadow-suave font-bold cursor-pointer"
            >
              ›
            </button>
          </>
        )}
      </div>
      {total > 1 && (
        <div className="flex justify-center gap-1.5">
          {imagens.map((img, i) => (
            <span key={img.id} className={cn("size-2 rounded-full", i === atual ? "bg-primaria" : "bg-divisor")} />
          ))}
        </div>
      )}
      {miniaturas && total > 1 && (
        <div className="flex gap-2">
          {imagens.map((img, i) => (
            <button
              key={img.id}
              onClick={() => setAtual(i)}
              className={cn("size-16 rounded-input border-2 cursor-pointer", i === atual ? "border-primaria" : "border-transparent")}
            >
              <Moldura caminho={img.url_imagem} alt={`foto ${i + 1}`} className="size-full" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
