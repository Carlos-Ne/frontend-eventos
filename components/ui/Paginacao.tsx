// "< Anterior 1 2 3 ... Próxima >"
import { cn } from "@/lib/cn";

export function Paginacao({ pagina, totalPaginas, aoMudar }: { pagina: number; totalPaginas: number; aoMudar: (p: number) => void }) {
  if (totalPaginas <= 1) return null;
  const paginas = Array.from({ length: totalPaginas }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPaginas || Math.abs(p - pagina) <= 2,
  );
  return (
    <nav className="flex items-center justify-center gap-2 py-4 text-corpo-sm" aria-label="Páginas">
      <button disabled={pagina === 1} onClick={() => aoMudar(pagina - 1)} className="text-secundaria disabled:opacity-40 cursor-pointer">
        ‹ Anterior
      </button>
      {paginas.map((p, i) => (
        <span key={p} className="flex items-center gap-2">
          {i > 0 && paginas[i - 1] !== p - 1 && <span className="text-texto-secundario">…</span>}
          <button
            onClick={() => aoMudar(p)}
            className={cn(
              "min-w-7 rounded-botao-sm px-2 py-1 cursor-pointer",
              p === pagina ? "bg-azul-institucional text-white" : "text-texto",
            )}
          >
            {p}
          </button>
        </span>
      ))}
      <button
        disabled={pagina === totalPaginas}
        onClick={() => aoMudar(pagina + 1)}
        className="text-secundaria disabled:opacity-40 cursor-pointer"
      >
        Próxima ›
      </button>
    </nav>
  );
}
