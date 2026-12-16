"use client";
// =================================================================
// TELA ADMIN: detalhe do pedido.
// Ações (cada uma valida a regra na API):
//   - Consultar no Asaas: pergunta a situação real da cobrança
//   - Confirmar pagamento: só no modo SIMULADO (testes)
//   - Cancelar: só PENDENTE (cancela a cobrança e devolve o estoque)
//   - Marcar retirada: só pedido de bazar PAGO, uma vez
//   - Reenviar e-mail de confirmação: só PAGO
// =================================================================
import { useParams } from "next/navigation";
import { useState } from "react";
import { Alerta, Badge, Carregando, corDaSituacao } from "@/components/ui/Avisos";
import { Botao, BotaoLink } from "@/components/ui/Botao";
import { Cartao } from "@/components/ui/Cartao";
import { STATUS_PAGAMENTO, TIPOS_EVENTO } from "@/constants/opcoes";
import { ROTAS } from "@/constants/rotas";
import { useCarregar } from "@/hooks/useCarregar";
import { dataHora, reais } from "@/lib/formatar";
import { acaoPedido, buscarPedidoAdmin, reenviarEmail, sincronizarPedido } from "@/services/admin";

const TIPOS_EMAIL: Record<string, string> = {
  PEDIDO_CRIADO: "Pedido criado (Pix)",
  PAGAMENTO_CONFIRMADO: "Pagamento confirmado",
  AVISO_EQUIPE: "Aviso para a equipe",
  APADRINHAMENTO_ENTREGUE: "Material entregue",
  PAGAMENTO_FORA_DO_PRAZO: "Pagamento fora do prazo",
};

export default function DetalhePedido() {
  const id = Number(useParams<{ id: string }>().id);
  const { dados: p, setDados, erro, carregando, recarregar } = useCarregar(() => buscarPedidoAdmin(id), [id]);
  const [mensagem, setMensagem] = useState<{ tipo: "erro" | "sucesso"; texto: string } | null>(null);
  const [ocupado, setOcupado] = useState(false);

  async function executar(acao: () => Promise<unknown>, sucesso: string, pergunta?: string) {
    if (pergunta && !confirm(pergunta)) return;
    setMensagem(null);
    setOcupado(true);
    try {
      await acao();
      await recarregar();
      setMensagem({ tipo: "sucesso", texto: sucesso });
    } catch (e) {
      setMensagem({ tipo: "erro", texto: (e as Error).message });
    } finally {
      setOcupado(false);
    }
  }

  if (carregando && !p) return <Carregando />;
  if (!p) return <Alerta tipo="erro">{erro}</Alerta>;
  const pendente = p.status_pagamento === "PENDENTE";

  return (
    <div className="flex flex-col gap-6">
      <BotaoLink href={`${ROTAS.admin.pedidos}?evento_id=${p.evento_id}`} variante="link" className="self-start">
        ← Pedidos
      </BotaoLink>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-titulo-pagina">Pedido {p.codigo}</h1>
        <Badge cor={corDaSituacao(p.status_pagamento)}>{STATUS_PAGAMENTO[p.status_pagamento]}</Badge>
        <span className="text-corpo-sm text-texto-secundario">{TIPOS_EVENTO[p.tipo_pedido]}</span>
      </div>
      {mensagem && <Alerta tipo={mensagem.tipo}>{mensagem.texto}</Alerta>}
      <div className="grid gap-6 md:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-6">
          <Cartao className="grid gap-2 text-corpo-sm sm:grid-cols-2">
            <p>
              <b>Nome:</b> {p.nome_completo}
            </p>
            <p>
              <b>E-mail:</b> {p.email}
            </p>
            <p>
              <b>Telefone:</b> {p.telefone}
            </p>
            <p>
              <b>CPF:</b> {p.cpf_mascarado}
            </p>
            <p>
              <b>Criado em:</b> {dataHora(p.criado_em)}
            </p>
            <p>
              <b>Pix expira:</b> {dataHora(p.expira_em)}
            </p>
            <p>
              <b>Pago em:</b> {dataHora(p.data_pagamento)}
            </p>
            <p>
              <b>Retirado em:</b> {dataHora(p.retirado_em)}
            </p>
            <p className="sm:col-span-2">
              <b>Gateway:</b> {p.gateway} · {p.gateway_cobranca_id ?? "sem cobrança"}
            </p>
            {p.local_retirada && (
              <p className="sm:col-span-2">
                <b>Retirada:</b> {p.local_retirada}
              </p>
            )}
            {p.observacao_interna && (
              <p className="sm:col-span-2 text-texto-secundario">
                <b>Observação:</b> {p.observacao_interna}
              </p>
            )}
          </Cartao>
          <Cartao className="flex flex-col gap-2 text-corpo-sm">
            <h2 className="font-bold">{p.tipo_pedido === "BAZAR" ? "Itens" : "Apadrinhamento"}</h2>
            {p.itens.map((i) => (
              <div key={i.id} className="flex justify-between">
                <span>
                  {i.quantidade}× {i.nome_item_snapshot}
                </span>
                <span>{reais(i.preco_unitario * i.quantidade)}</span>
              </div>
            ))}
            {p.apadrinhamento_pedido_id && (
              <BotaoLink href={ROTAS.admin.apadrinhamento(p.apadrinhamento_pedido_id)} variante="link" className="self-start">
                Abrir pedido escolar →
              </BotaoLink>
            )}
            <div className="flex justify-between border-t border-divisor pt-2 font-bold">
              <span>Total</span>
              <span>{reais(p.valor_total)}</span>
            </div>
          </Cartao>
          <Cartao className="flex flex-col gap-2">
            <h2 className="font-bold">E-mails</h2>
            {!p.emails?.length && <p className="text-corpo-sm text-texto-secundario">Nenhum e-mail registrado.</p>}
            {p.emails?.map((e) => (
              <div
                key={e.id}
                className="flex flex-wrap items-center justify-between gap-2 border-b border-divisor py-2 text-corpo-sm last:border-0"
              >
                <div>
                  <p className="font-medium">{TIPOS_EMAIL[e.tipo] ?? e.tipo}</p>
                  <p className="text-xs text-texto-secundario">
                    {e.destinatario} · {dataHora(e.enviado_em ?? e.criado_em)}
                  </p>
                  {e.ultimo_erro && <p className="text-xs text-perigo">{e.ultimo_erro}</p>}
                </div>
                <Badge cor={corDaSituacao(e.status)}>{e.status}</Badge>
              </div>
            ))}
          </Cartao>
        </div>
        <Cartao className="flex flex-col gap-3 self-start">
          <h2 className="font-bold">Ações</h2>
          {p.gateway_cobranca_id && (
            <Botao
              variante="secundaria"
              disabled={ocupado}
              onClick={() => executar(async () => setDados(await sincronizarPedido(id)), "Situação consultada no gateway.")}
            >
              Consultar pagamento no {p.gateway === "ASAAS" ? "Asaas" : "gateway"}
            </Botao>
          )}
          {pendente && p.gateway === "SIMULADO" && (
            <Botao
              disabled={ocupado}
              onClick={() =>
                executar(
                  () => acaoPedido(id, "confirmar-pagamento"),
                  "Pagamento confirmado (simulado).",
                  "Confirmar o pagamento deste pedido de teste?",
                )
              }
            >
              Confirmar pagamento (teste)
            </Botao>
          )}
          {p.status_pagamento === "PAGO" && p.tipo_pedido === "BAZAR" && !p.retirado_em && (
            <Botao
              disabled={ocupado}
              onClick={() =>
                executar(() => acaoPedido(id, "retirada"), "Retirada registrada.", "Confirmar que o comprador retirou os itens?")
              }
            >
              Marcar como retirado
            </Botao>
          )}
          {p.status_pagamento === "PAGO" && (
            <Botao
              variante="contorno"
              disabled={ocupado}
              onClick={() => executar(() => reenviarEmail(id), "E-mail de confirmação colocado na fila de envio.")}
            >
              Reenviar e-mail de confirmação
            </Botao>
          )}
          {pendente && (
            <Botao
              variante="perigo"
              disabled={ocupado}
              onClick={() =>
                executar(
                  () => acaoPedido(id, "cancelar"),
                  "Pedido cancelado.",
                  "Cancelar o pedido? A cobrança Pix é cancelada e os itens voltam para o evento.",
                )
              }
            >
              Cancelar pedido
            </Botao>
          )}
          <BotaoLink href={ROTAS.pedido(p.token)} variante="link" target="_blank">
            Ver a tela do cliente ↗
          </BotaoLink>
        </Cartao>
      </div>
    </div>
  );
}
