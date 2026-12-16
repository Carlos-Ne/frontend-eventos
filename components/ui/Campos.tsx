// Campos de formulário: borda 1.5px e raio 10px, como no guia.
import { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

const base =
  "w-full bg-superficie border-[1.5px] border-divisor rounded-input px-3 py-2 text-corpo-sm text-texto placeholder:text-texto-secundario/70 focus:border-secundaria outline-none";

function Rotulo({ texto, ajuda, children, erro }: { texto: string; ajuda?: string; erro?: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 text-corpo-sm font-medium text-texto">
      {texto}
      {children}
      {ajuda && !erro && <span className="text-xs font-regular text-texto-secundario">{ajuda}</span>}
      {erro && <span className="text-xs font-medium text-perigo">{erro}</span>}
    </label>
  );
}

type Comum = { rotulo: string; ajuda?: string; erro?: string };

export function Campo({ rotulo, ajuda, erro, className, ...resto }: Comum & ComponentProps<"input">) {
  return (
    <Rotulo texto={rotulo} ajuda={ajuda} erro={erro}>
      <input {...resto} className={cn(base, className)} />
    </Rotulo>
  );
}

export function AreaTexto({ rotulo, ajuda, erro, className, ...resto }: Comum & ComponentProps<"textarea">) {
  return (
    <Rotulo texto={rotulo} ajuda={ajuda} erro={erro}>
      <textarea rows={4} {...resto} className={cn(base, "resize-y", className)} />
    </Rotulo>
  );
}

export function Selecao({
  rotulo,
  ajuda,
  erro,
  opcoes,
  className,
  vazio,
  ...resto
}: Comum & ComponentProps<"select"> & { opcoes: Record<string, string>; vazio?: string }) {
  return (
    <Rotulo texto={rotulo} ajuda={ajuda} erro={erro}>
      <select {...resto} className={cn(base, className)}>
        {vazio !== undefined && <option value="">{vazio}</option>}
        {Object.entries(opcoes).map(([valor, texto]) => (
          <option key={valor} value={valor}>
            {texto}
          </option>
        ))}
      </select>
    </Rotulo>
  );
}
