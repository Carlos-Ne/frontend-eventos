"use client";
// =================================================================
// TELA: Pagamento (QR Code Pix dinâmico) e "Pagamento confirmado!"
// Figma: lado direito de "Finalizar compra" e tela "Pagamento".
// A tela consulta a API a cada 5 segundos enquanto o pedido está
// PENDENTE. O botão "Já paguei, verificar" pergunta ao Asaas na hora.
// =================================================================
/* eslint-disable @next/next/no-img-element -- QR Code vem em base64 da API */
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { CabecalhoCliente, Conteudo, Rodape } from "@/components/layout/CabecalhoCliente";
import { Alerta, Badge, Carregando, corDaSituacao } from "@/components/ui/Avisos";
import { Botao, BotaoLink } from "@/components/ui/Botao";
import { Cartao } from "@/components/ui/Cartao";
import { STATUS_PAGAMENTO } from "@/constants/opcoes";
import { ROTAS } from "@/constants/rotas";
import { useCarregar } from "@/hooks/useCarregar";
import { dataHora, reais, tempoRestante } from "@/lib/formatar";
import { buscarPedido, simularPagamento, verificarPagamento } from "@/services/pedidos";
import { PedidoPublico } from "@/types/pedido";

export default function PaginaPedido() {
  const token = useParams<{ token: string }>().token;
  const { dados: pedido, setDados, erro, carregando } = useCarregar(() => buscarPedido(token), [token]);
  const [agora, setAgora] = useState(() => Date.now());
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const pendente = pedido?.status_pagamento === "PENDENTE";

  // Relógio da contagem regressiva + consulta automática a cada 5 s.
  useEffect(() => {
    if (!pendente) return;
    const relogio = setInterval(() => setAgora(Date.now()), 1000);
    const consulta = setInterval(
      () =>
        buscarPedido(token)
          .then(setDados)
          .catch(() => undefined),
      5000,
    );
    return () => (clearInterval(relogio), clearInterval(consulta));
  }, [pendente, token, setDados]);

  async function agir(acao: (t: string) => Promise<PedidoPublico>) {
    setOcupado(true);
    setMensagem(null);
    try {
      const atualizado = await acao(token);
      setDados(atualizado);
      if (atualizado.status_pagamento === "PENDENTE") setMensagem("Ainda não recebemos o pagamento. Se já pagou, aguarde alguns segundos.");
    } catch (e) {
      setMensagem((e as Error).message);
    } finally {
      setOcupado(false);
    }
  }

  async function copiar(texto: string) {
    await navigator.clipboard.writeText(texto).catch(() => undefined);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  }

  return (
    <>
      <CabecalhoCliente titulo="Pagamento" voltar={{ href: ROTAS.inicio, texto: "Eventos" }} semCarrinho />
      <Conteudo>
        {carregando && <Carregando />}
        <Alerta tipo="erro">{erro}</Alerta>
        {pedido?.status_pagamento === "PAGO" && <Confirmado pedido={pedido} />}
        {pedido && pedido.status_pagamento !== "PAGO" && (
          <div className="grid gap-6 md:grid-cols-[1fr_380px]">
            <Cartao className="flex flex-col gap-3 self-start">
              <div className="flex items-center justify-between">
                <h2 className="text-titulo-cartao">Pedido {pedido.codigo}</h2>
                <Badge cor={corDaSituacao(pedido.status_pagamento)}>{STATUS_PAGAMENTO[pedido.status_pagamento]}</Badge>
              </div>
              <p className="text-corpo-sm text-texto-secundario">{pedido.evento.nome_evento}</p>
              <Linhas pedido={pedido} />
              {!pendente && (
                <Alerta tipo="aviso">
                  Este pedido foi {STATUS_PAGAMENTO[pedido.status_pagamento].toLowerCase()} e os itens voltaram para o evento. Você pode
                  fazer um novo pedido.
                </Alerta>
              )}
              {!pendente && <BotaoLink href={ROTAS.evento(pedido.evento.id)}>Voltar ao evento</BotaoLink>}
            </Cartao>
            {pendente && pedido.pix && (
              <Cartao className="flex flex-col items-center gap-3">
                <h2 className="self-start text-titulo-cartao">Pague com Pix</h2>
                <img
                  src={`data:image/png;base64,${pedido.pix.qr_code_base64}`}
                  alt="QR Code Pix dinâmico"
                  className="size-56 rounded-input border border-divisor"
                />
                <p className="text-corpo-sm text-texto-secundario">
                  Código Pix copia e cola · Expira em <b className="text-texto">{tempoRestante(pedido.pix.expira_em, agora)}</b>
                </p>
                <Botao variante="contorno" className="w-full" onClick={() => copiar(pedido.pix!.codigo_pix)}>
                  {copiado ? "Copiado!" : "Copiar código Pix"}
                </Botao>
                <Botao className="w-full" carregando={ocupado} onClick={() => agir(verificarPagamento)}>
                  Já paguei, verificar
                </Botao>
                {pedido.pode_simular_pagamento && (
                  <Botao variante="secundaria" className="w-full" disabled={ocupado} onClick={() => agir(simularPagamento)}>
                    Simular pagamento (ambiente de teste)
                  </Botao>
                )}
                <p className="text-xs text-texto-secundario">Status: aguardando pagamento · esta tela atualiza sozinha.</p>
                {mensagem && <Alerta tipo="info">{mensagem}</Alerta>}
              </Cartao>
            )}
          </div>
        )}
      </Conteudo>
      <Rodape />
    </>
  );
}

function Linhas({ pedido }: { pedido: PedidoPublico }) {
  return (
    <div className="flex flex-col gap-1 text-corpo-sm">
      {pedido.apadrinhamento ? (
        <div className="flex justify-between">
          <span>
            Apadrinhamento {pedido.apadrinhamento.codigo} · {pedido.apadrinhamento.nome_pedido}
          </span>
          <span>{reais(pedido.valor_total)}</span>
        </div>
      ) : (
        pedido.itens.map((i) => (
          <div key={i.item_id} className="flex justify-between">
            <span>
              {i.quantidade}× {i.nome}
            </span>
            <span>{reais(i.preco_unitario * i.quantidade)}</span>
          </div>
        ))
      )}
      <div className="mt-2 flex justify-between border-t border-divisor pt-2 font-bold">
        <span>Total</span>
        <span>{reais(pedido.valor_total)}</span>
      </div>
    </div>
  );
}

function Confirmado({ pedido }: { pedido: PedidoPublico }) {
  return (
    <Cartao className="mx-auto flex max-w-xl flex-col items-center gap-4 py-10 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-primaria text-3xl text-white">✓</span>
      <h2 className="text-titulo-pagina">{pedido.apadrinhamento ? "Apadrinhamento confirmado!" : "Pagamento confirmado!"}</h2>
      <p className="text-corpo-sm text-texto-secundario">
        {pedido.apadrinhamento
          ? "Enviamos um e-mail de confirmação. A Casa vai comprar o material e avisaremos quando for entregue."
          : "Enviamos um e-mail de confirmação com as informações de como e onde retirar os itens."}
      </p>
      <div className="w-full rounded-input bg-fundo p-4 text-left">
        <p className="mb-2 font-bold">Resumo do pedido {pedido.codigo}</p>
        <Linhas pedido={pedido} />
        <p className="mt-2 text-xs text-texto-secundario">Pago em {dataHora(pedido.data_pagamento)}</p>
        {pedido.retirada && (
          <div className="mt-3 border-t border-divisor pt-3 text-corpo-sm">
            <p>
              <b>Retirada:</b> {pedido.retirada.local}
            </p>
            {pedido.retirada.instrucoes && <p className="text-texto-secundario">{pedido.retirada.instrucoes}</p>}
            {pedido.retirada.retirado_em && <p className="text-primaria">Retirado em {dataHora(pedido.retirada.retirado_em)}</p>}
          </div>
        )}
      </div>
      <BotaoLink href={ROTAS.evento(pedido.evento.id)} className="w-full">
        {pedido.apadrinhamento ? "Ver outros pedidos" : "Voltar ao bazar"}
      </BotaoLink>
      <BotaoLink href={ROTAS.inicio} variante="contorno" className="w-full">
        Ver outros eventos
      </BotaoLink>
    </Cartao>
  );
}
