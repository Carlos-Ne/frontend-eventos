"use client";
// TELA ADMIN: editar pedido escolar + "Marcar como entregue" / "Cancelar".
//   DISPONIVEL  -> pode editar tudo, cancelar ou remover
//   APADRINHADO -> a Casa compra o material e marca como ENTREGUE
//                  (o padrinho recebe um e-mail de agradecimento)
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Alerta, Badge, Carregando, corDaSituacao } from "@/components/ui/Avisos";
import { Botao } from "@/components/ui/Botao";
import { STATUS_APADRINHAMENTO } from "@/constants/opcoes";
import { ROTAS } from "@/constants/rotas";
import { useCarregar } from "@/hooks/useCarregar";
import { atualizarApadrinhamento, buscarApadrinhamentoAdmin, mudarSituacaoApadrinhamento } from "@/services/admin";
import { FormApadrinhamento } from "../../_components/FormApadrinhamento";

export default function EditarApadrinhamento() {
  const id = Number(useParams<{ id: string }>().id);
  const router = useRouter();
  const { dados: pedido, erro, carregando, recarregar } = useCarregar(() => buscarApadrinhamentoAdmin(id), [id]);
  const [erroAcao, setErroAcao] = useState<string | null>(null);

  async function acao(nome: "entregar" | "cancelar", pergunta: string) {
    if (!confirm(pergunta)) return;
    setErroAcao(null);
    try {
      await mudarSituacaoApadrinhamento(id, nome);
      await recarregar();
    } catch (e) {
      setErroAcao((e as Error).message);
    }
  }

  if (carregando && !pedido) return <Carregando />;
  if (!pedido) return <Alerta tipo="erro">{erro}</Alerta>;
  const voltar = () => router.push(ROTAS.admin.editarEvento(pedido.evento_id, 3));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-titulo-pagina">Pedido {pedido.codigo}</h1>
        <div className="flex items-center gap-2">
          <Badge cor={corDaSituacao(pedido.status)}>{STATUS_APADRINHAMENTO[pedido.status]}</Badge>
          {pedido.status === "APADRINHADO" && (
            <Botao tamanho="sm" onClick={() => acao("entregar", "Confirmar que o material foi comprado e entregue à criança?")}>
              Marcar como entregue
            </Botao>
          )}
          {pedido.status === "DISPONIVEL" && (
            <Botao tamanho="sm" variante="perigo" onClick={() => acao("cancelar", "Cancelar este pedido? Ele sai da lista pública.")}>
              Cancelar pedido
            </Botao>
          )}
        </div>
      </div>
      <Alerta tipo="erro">{erroAcao}</Alerta>
      {pedido.status !== "DISPONIVEL" && (
        <Alerta tipo="aviso">Este pedido já foi escolhido por um padrinho (ou cancelado): por isso os dados não podem mais mudar.</Alerta>
      )}
      <FormApadrinhamento
        key={pedido.status}
        pedido={pedido}
        somenteLeitura={pedido.status !== "DISPONIVEL"}
        aoVoltar={voltar}
        aoSalvar={async (d) => {
          await atualizarApadrinhamento(id, d);
          voltar();
        }}
      />
    </div>
  );
}
