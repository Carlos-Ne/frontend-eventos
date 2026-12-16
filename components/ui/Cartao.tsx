// Cartão branco sobre o fundo (raio 16px, sombra suave), como no guia.
import { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export function Cartao({ className, ...resto }: ComponentProps<"div">) {
  return <div {...resto} className={cn("bg-superficie rounded-cartao shadow-suave p-5", className)} />;
}

export function TituloCartao({ className, ...resto }: ComponentProps<"h2">) {
  return <h2 {...resto} className={cn("text-titulo-cartao text-texto", className)} />;
}
