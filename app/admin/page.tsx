"use client";
// =================================================================
// TELA ADMIN: "Eventos para arrecadação" (filtros Todos/Bazar/Apadrinhamento)
// Figma: "Admin | Criação de evento" -> primeira tela.
// =================================================================
import { useState } from "react";
import { Alerta, Badge, Carregando, corDaSituacao, Vazio } from "@/components/ui/Avisos";
import { BotaoLink } from "@/components/ui/Botao";
import { Cartao } from "@/components/ui/Cartao";
import { Moldura } from "@/components/ui/Imagem";
import { SITUACOES_EVENTO } from "@/constants/opcoes";
import { ROTAS } from "@/constants/rotas";
import { useCarregar } from "@/hooks/useCarregar";
import { cn } from "@/lib/cn";
import { reais } from "@/lib/formatar";
import { listarEventos } from "@/services/admin";
import { Evento, TipoEvento } from "@/types/evento";

function resumo(e: Evento): string {
  if (e.tipo_evento === "BAZAR") return `${e.resumo.itens_disponiveis} itens à venda`;
  return `${e.resumo.apadrinhamentos_concluidos} de ${e.resumo.apadrinhamentos_total} crianças apadrinhadas`;
}

export default function PainelEventos() {
  const [filtro, setFiltro] = useState<TipoEvento | undefined>();
  const { dados: eventos, erro, carregando } = useCarregar(() => listarEventos(filtro), [filtro]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-titulo-pagina">Eventos para arrecadação</h1>
        <BotaoLink href={ROTAS.admin.novoEvento}>+ Novo evento</BotaoLink>
      </div>
      <div className="flex gap-2">
        {(
          [
            [undefined, "Todos"],
            ["BAZAR", "Bazar"],
            ["APADRINHAMENTO", "Apadrinhamento"],
          ] as const
        ).map(([valor, texto]) => (
          <button
            key={texto}
            onClick={() => setFiltro(valor)}
            className={cn(
              "rounded-botao-sm px-4 py-1.5 text-corpo-sm cursor-pointer",
              filtro === valor ? "bg-azul-institucional text-white" : "bg-superficie border border-divisor text-texto-secundario",
            )}
          >
            {texto}
          </button>
        ))}
      </div>
      {carregando && <Carregando />}
      <Alerta tipo="erro">{erro}</Alerta>
      {eventos?.length === 0 && <Vazio>Nenhum evento ainda. Crie o primeiro!</Vazio>}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {eventos?.map((e) => (
          <Cartao key={e.id} className="flex flex-col gap-2">
            <Moldura caminho={e.imagem_capa?.url_imagem} alt="imagem do evento" className="aspect-[2/1]" />
            <div className="flex items-center gap-2">
              <Badge cor={corDaSituacao(e.situacao)}>{SITUACOES_EVENTO[e.situacao]}</Badge>
            </div>
            <h2 className="text-titulo-cartao">{e.nome_evento}</h2>
            <p className="text-corpo-sm text-texto-secundario">{resumo(e)}</p>
            <p className="text-xs text-texto-secundario">
              {e.resumo.pedidos_pagos} pedido(s) pago(s) · {reais(e.resumo.valor_arrecadado)} arrecadados
            </p>
            <div className="mt-auto grid grid-cols-2 gap-2 pt-2">
              <BotaoLink href={ROTAS.admin.evento(e.id)}>Abrir</BotaoLink>
              <BotaoLink href={ROTAS.admin.editarEvento(e.id)} variante="contorno">
                Editar
              </BotaoLink>
            </div>
          </Cartao>
        ))}
      </div>
    </div>
  );
}
