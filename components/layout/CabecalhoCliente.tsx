"use client";
// Barra superior das telas do cliente: título, voltar e botão do carrinho.
import Link from "next/link";
import { ReactNode } from "react";
import { ROTAS } from "@/constants/rotas";
import { useCarrinho } from "@/hooks/useCarrinho";

type Props = { titulo: string; voltar?: { href: string; texto: string }; direita?: ReactNode; semCarrinho?: boolean };

export function CabecalhoCliente({ titulo, voltar, direita, semCarrinho }: Props) {
  const { carrinho } = useCarrinho();
  const quantidade = carrinho?.itens.length ?? 0;
  return (
    <header className="bg-superficie border-b border-divisor">
      <div className="mx-auto flex max-w-6xl items-center gap-6 px-5 py-4">
        {voltar && (
          <Link href={voltar.href} className="text-corpo-sm text-secundaria hover:underline">
            ← {voltar.texto}
          </Link>
        )}
        <h1 className="font-bold text-texto">{titulo}</h1>
        <div className="ml-auto flex items-center gap-4">
          {direita}
          {!semCarrinho && (
            <Link href={ROTAS.carrinho} className="rounded-botao-sm bg-azul-institucional px-4 py-2 text-corpo-sm font-bold text-white">
              Carrinho ({quantidade})
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export function Conteudo({ children }: { children: ReactNode }) {
  return <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8">{children}</main>;
}

export function Rodape() {
  return (
    <footer className="py-6 text-center text-xs text-texto-secundario">
      Casa São Domingos Sávio · “Educação, fé e oportunidades para um futuro melhor.” ·{" "}
      <Link href={ROTAS.admin.inicio} className="hover:underline">
        Área administrativa
      </Link>
    </footer>
  );
}
