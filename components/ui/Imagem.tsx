// Moldura de imagem: mostra a foto da API ou um fundo com o texto.
/* eslint-disable @next/next/no-img-element -- as fotos vêm da API (outra origem) */
import { urlImagem } from "@/lib/imagem";
import { cn } from "@/lib/cn";

export function Moldura({ caminho, alt, className }: { caminho?: string | null; alt: string; className?: string }) {
  const url = urlImagem(caminho);
  return (
    <div className={cn("overflow-hidden rounded-input bg-fundo flex items-center justify-center", className)}>
      {url ? <img src={url} alt={alt} className="imagem-cobre" /> : <span className="text-xs text-texto-secundario">{alt}</span>}
    </div>
  );
}
