"use client";
// =================================================================
// TELA ADMIN: painel de um evento (resumo + ações de status).
//   RASCUNHO  -> publicar / excluir
//   PUBLICADO -> encerrar / cancelar (cancelar também cancela os Pix pendentes)
// =================================================================
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Alerta, Badge, Carregando, corDaSituacao } from "@/components/ui/Avisos";
import { Botao, BotaoLink } from "@/components/ui/Botao";
import { Cartao } from "@/components/ui/Cartao";
import { Moldura } from "@/components/ui/Imagem";
import { SITUACOES_EVENTO, TIPOS_EVENTO } from "@/constants/opcoes";
import { ROTAS } from "@/constants/rotas";
import { useCarregar } from "@/hooks/useCarregar";
import { data, dataHora, reais } from "@/lib/formatar";
import { buscarEventoAdmin, excluirEvento, mudarSituacaoEvento } from "@/services/admin";

export default function PainelEvento() {
  const id = Number(useParams<{ id: string }>().id);
  const router = useRouter();
  const { dados: evento, erro, carregando, recarregar } = useCarregar(() => buscarEventoAdmin(id), [id]);
  const [erroAcao, setErroAcao] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);

  async function executar(acao: () => Promise<unknown>, pergunta?: string) {
    if (pergunta && !confirm(pergunta)) return;
    setErroAcao(null);
    setOcupado(true);
    try {
      await acao();
      await recarregar();
    } catch (e) {
      setErroAcao((e as Error).message);
    } finally {
      setOcupado(false);
    }
  }

  if (carregando && !evento) return <Carregando />;
  if (!evento) return <Alerta tipo="erro">{erro}</Alerta>;
  const r = evento.resumo;
  const ehBazar = evento.tipo_evento === "BAZAR";

  return (
    <div className="flex flex-col gap-6">
      <BotaoLink href={ROTAS.admin.inicio} variante="link" className="self-start">
        ← Eventos
      </BotaoLink>
      <div className="grid gap-6 md:grid-cols-[1fr_320px]">
        <Cartao className="flex flex-col gap-3">
          <Moldura caminho={evento.imagem_capa?.url_imagem} alt="capa" className="aspect-[3/1]" />
          <div className="flex flex-wrap items-center gap-2">
            <Badge cor={corDaSituacao(evento.situacao)}>{SITUACOES_EVENTO[evento.situacao]}</Badge>
            <span className="text-xs text-texto-secundario">{TIPOS_EVENTO[evento.tipo_evento]}</span>
          </div>
          <h1 className="text-titulo-pagina">{evento.nome_evento}</h1>
          <p className="text-corpo-sm text-texto-secundario">
            {data(evento.data_inicio)} a {data(evento.data_fim)}
            {evento.publicado_em && ` · publicado em ${dataHora(evento.publicado_em)}`}
          </p>
          {evento.descricao && <p className="text-corpo-sm">{evento.descricao}</p>}
          {ehBazar && (
            <div className="rounded-input bg-fundo p-3 text-corpo-sm">
              <p>
                <b>Retirada:</b> {evento.local_retirada ?? "não informado"}
              </p>
              {evento.instrucoes_retirada && <p className="text-texto-secundario">{evento.instrucoes_retirada}</p>}
            </div>
          )}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {(ehBazar
              ? [
                  ["Itens", r.itens_total],
                  ["Disponíveis", r.itens_disponiveis],
                ]
              : [
                  ["Pedidos", r.apadrinhamentos_total],
                  ["Apadrinhados", r.apadrinhamentos_concluidos],
                ]
            )
              .concat([
                ["Pagamentos", r.pedidos_pagos],
                ["Arrecadado", reais(r.valor_arrecadado)],
              ])
              .map(([rotulo, valor]) => (
                <div key={rotulo} className="rounded-input border border-divisor p-3">
                  <p className="text-xs text-texto-secundario">{rotulo}</p>
                  <p className="text-lg font-extrabold text-azul-institucional">{valor}</p>
                </div>
              ))}
          </div>
        </Cartao>
        <Cartao className="flex flex-col gap-3 self-start">
          <h2 className="font-bold">Ações</h2>
          <Alerta tipo="erro">{erroAcao}</Alerta>
          {["RASCUNHO", "PUBLICADO"].includes(evento.status_evento) && (
            <BotaoLink href={ROTAS.admin.editarEvento(id, 2)} variante="contorno">
              Editar dados
            </BotaoLink>
          )}
          {["RASCUNHO", "PUBLICADO"].includes(evento.status_evento) && (
            <BotaoLink href={ROTAS.admin.editarEvento(id, 3)} variante="contorno">
              {ehBazar ? "Produtos do bazar" : "Pedidos de apadrinhamento"}
            </BotaoLink>
          )}
          {evento.status_evento === "RASCUNHO" && <BotaoLink href={ROTAS.admin.editarEvento(id, 4)}>Revisar e publicar</BotaoLink>}
          {evento.status_evento === "PUBLICADO" && (
            <Botao
              variante="secundaria"
              disabled={ocupado}
              onClick={() => executar(() => mudarSituacaoEvento(id, "encerrar"), "Encerrar o evento agora? Ele sai da vitrine.")}
            >
              Encerrar agora
            </Botao>
          )}
          {["RASCUNHO", "PUBLICADO"].includes(evento.status_evento) && (
            <Botao
              variante="perigo"
              disabled={ocupado}
              onClick={() =>
                executar(() => mudarSituacaoEvento(id, "cancelar"), "Cancelar o evento? Os Pix ainda não pagos serão cancelados.")
              }
            >
              Cancelar evento
            </Botao>
          )}
          {evento.status_evento === "RASCUNHO" && (
            <Botao
              variante="perigo"
              disabled={ocupado}
              onClick={() =>
                executar(async () => {
                  await excluirEvento(id);
                  router.push(ROTAS.admin.inicio);
                }, "Excluir o rascunho e tudo o que foi cadastrado nele?")
              }
            >
              Excluir rascunho
            </Botao>
          )}
          <BotaoLink href={`${ROTAS.admin.pedidos}?evento_id=${id}`} variante="link">
            Ver pedidos e pagamentos →
          </BotaoLink>
          {evento.situacao !== "RASCUNHO" && (
            <BotaoLink href={ROTAS.evento(id)} variante="link" target="_blank">
              Ver como o público vê ↗
            </BotaoLink>
          )}
        </Cartao>
      </div>
    </div>
  );
}
