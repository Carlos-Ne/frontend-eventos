// Botão da identidade visual: principal (verde, raio 10px), secundário
// (azul sereno, raio 8px), contorno, perigo e link.
import Link from "next/link";
import { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type Variante = "primaria" | "secundaria" | "contorno" | "perigo" | "link";

const estilos: Record<Variante, string> = {
  primaria: "bg-primaria text-white hover:bg-primaria-hover rounded-botao",
  secundaria: "bg-secundaria text-white hover:bg-secundaria-hover rounded-botao-sm",
  contorno: "bg-superficie text-secundaria border border-divisor hover:bg-fundo rounded-botao",
  perigo: "bg-superficie text-perigo border border-divisor hover:bg-coral-suave rounded-botao",
  link: "text-secundaria hover:underline px-0",
};

type Props = ComponentProps<"button"> & { variante?: Variante; carregando?: boolean; tamanho?: "sm" | "md" };

export function Botao({ variante = "primaria", carregando, tamanho = "md", className, children, disabled, ...resto }: Props) {
  return (
    <button
      {...resto}
      disabled={disabled || carregando}
      className={cn(
        "inline-flex items-center justify-center gap-2 font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer",
        tamanho === "sm" ? "px-3 py-1.5 text-corpo-sm" : "px-5 py-2.5 text-corpo-sm",
        estilos[variante],
        className,
      )}
    >
      {carregando ? "Aguarde..." : children}
    </button>
  );
}

type PropsLink = ComponentProps<typeof Link> & { variante?: Variante; tamanho?: "sm" | "md" };

export function BotaoLink({ variante = "primaria", tamanho = "md", className, ...resto }: PropsLink) {
  return (
    <Link
      {...resto}
      className={cn(
        "inline-flex items-center justify-center gap-2 font-bold transition-colors",
        tamanho === "sm" ? "px-3 py-1.5 text-corpo-sm" : "px-5 py-2.5 text-corpo-sm",
        estilos[variante],
        className,
      )}
    />
  );
}
