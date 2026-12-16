"use client";
// Barra superior do painel (igual ao wireframe: menu dos módulos, Eventos ativo).
import Link from "next/link";
import { ROTAS } from "@/constants/rotas";
import { cn } from "@/lib/cn";

const MODULOS = ["Alunos", "Doações", "Eventos", "Biblioteca", "Jogos"];

export function CabecalhoAdmin({ usuario, aoSair }: { usuario?: string; aoSair?: () => void }) {
  return (
    <header className="bg-superficie border-b border-divisor">
      <div className="mx-auto flex max-w-6xl items-center gap-8 px-5 py-4">
        <Link href={ROTAS.admin.inicio} className="flex items-center gap-2 font-bold text-texto">
          <span className="grid size-8 place-items-center rounded-full bg-verde-suave text-primaria">✚</span>
          Casa São Domingos Sávio
        </Link>
        <nav className="hidden gap-5 text-corpo-sm md:flex">
          {MODULOS.map((m) => (
            <span key={m} className={cn(m === "Eventos" ? "font-bold text-texto" : "text-texto-secundario")}>
              {m === "Eventos" ? <Link href={ROTAS.admin.inicio}>{m}</Link> : m}
            </span>
          ))}
          <Link href={ROTAS.admin.pedidos} className="text-secundaria">
            Pedidos
          </Link>
        </nav>
        {usuario && (
          <div className="ml-auto flex items-center gap-3 text-corpo-sm">
            <span className="text-texto-secundario">{usuario}</span>
            <button onClick={aoSair} className="text-secundaria hover:underline cursor-pointer">
              Sair
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
