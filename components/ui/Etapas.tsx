// Abas das etapas do cadastro de evento: 1. Tipo · 2. Dados · 3. Produtos · 4. Publicar
import { cn } from "@/lib/cn";

export function Etapas({ etapas, atual, aoEscolher }: { etapas: string[]; atual: number; aoEscolher?: (n: number) => void }) {
  return (
    <div className="flex flex-wrap gap-2" role="tablist">
      {etapas.map((texto, i) => {
        const n = i + 1;
        return (
          <button
            key={texto}
            role="tab"
            aria-selected={n === atual}
            disabled={!aoEscolher}
            onClick={() => aoEscolher?.(n)}
            className={cn(
              "rounded-full border px-4 py-1.5 text-corpo-sm font-medium",
              n === atual
                ? "bg-azul-institucional border-azul-institucional text-white"
                : "bg-superficie border-divisor text-texto-secundario",
              aoEscolher && "cursor-pointer",
            )}
          >
            {n}. {texto}
          </button>
        );
      })}
    </div>
  );
}
