"use client";
// =================================================================
// TELA ADMIN: Editar evento — etapas 1 a 4 do Figma.
//   1/2. Tipo e Dados (o tipo não muda depois de criado)
//   3.   Produtos do bazar  OU  Pedidos de apadrinhamento
//   4.   Publicar (revisão com checklist)
// A etapa vem na URL (?etapa=3) para dar para voltar com o navegador.
// =================================================================
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Alerta, Badge, Carregando, corDaSituacao } from "@/components/ui/Avisos";
import { Etapas } from "@/components/ui/Etapas";
import { SITUACOES_EVENTO } from "@/constants/opcoes";
import { ROTAS } from "@/constants/rotas";
import { useCarregar } from "@/hooks/useCarregar";
import { atualizarEvento, buscarEventoAdmin } from "@/services/admin";
import { FormDadosEvento } from "../../../_components/FormDadosEvento";
import { EtapaConteudo } from "./_components/EtapaConteudo";
import { EtapaPublicar } from "./_components/EtapaPublicar";

function Editar() {
  const id = Number(useParams<{ id: string }>().id);
  const router = useRouter();
  const etapa = Math.min(Math.max(Number(useSearchParams().get("etapa")) || 2, 1), 4);
  const { dados: evento, erro, carregando, recarregar } = useCarregar(() => buscarEventoAdmin(id), [id]);
  const irPara = (n: number) => router.push(ROTAS.admin.editarEvento(id, n));

  if (carregando && !evento) return <Carregando />;
  if (!evento) return <Alerta tipo="erro">{erro}</Alerta>;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-titulo-pagina">Eventos · {evento.nome_evento}</h1>
        <Badge cor={corDaSituacao(evento.situacao)}>{SITUACOES_EVENTO[evento.situacao]}</Badge>
      </div>
      <Etapas
        etapas={["Tipo", "Dados", evento.tipo_evento === "BAZAR" ? "Produtos" : "Pedidos", "Publicar"]}
        atual={etapa === 1 ? 2 : etapa}
        aoEscolher={irPara}
      />
      {["ENCERRADO", "CANCELADO"].includes(evento.status_evento) && (
        <Alerta tipo="aviso">Este evento está {evento.status_evento.toLowerCase()} e não pode mais ser alterado.</Alerta>
      )}
      {etapa <= 2 && (
        <FormDadosEvento
          key={evento.id}
          evento={evento}
          textoBotao="Salvar e continuar"
          aoSalvar={async (dados) => {
            await atualizarEvento(id, dados);
            await recarregar();
            irPara(3);
          }}
        />
      )}
      {etapa === 3 && <EtapaConteudo evento={evento} aoContinuar={() => irPara(4)} />}
      {etapa === 4 && <EtapaPublicar evento={evento} aoMudar={recarregar} />}
    </div>
  );
}

export default function PaginaEditar() {
  return (
    <Suspense fallback={<Carregando />}>
      <Editar />
    </Suspense>
  );
}
