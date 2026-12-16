"use client";
// =================================================================
// TELA ADMIN: Pedidos e pagamentos (todos os eventos ou um só).
// Filtros: evento, tipo, situação do pagamento e busca por
// código (PED-000042), nome ou e-mail. O CPF aparece mascarado.
// =================================================================
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Alerta, Badge, Carregando, corDaSituacao, Vazio } from "@/components/ui/Avisos";
import { Selecao } from "@/components/ui/Campos";
import { Cartao } from "@/components/ui/Cartao";
import { Paginacao } from "@/components/ui/Paginacao";
import { STATUS_PAGAMENTO, TIPOS_EVENTO } from "@/constants/opcoes";
import { ROTAS } from "@/constants/rotas";
import { useCarregar } from "@/hooks/useCarregar";
import { dataHora, reais } from "@/lib/formatar";
import { listarEventos, listarPedidos } from "@/services/admin";

function Pedidos() {
  const params = useSearchParams();
  const [eventoId, setEventoId] = useState(params.get("evento_id") ?? "");
  const [tipo, setTipo] = useState("");
  const [status, setStatus] = useState("");
  const [busca, setBusca] = useState("");
  const [buscaAplicada, setBuscaAplicada] = useState("");
  const [pagina, setPagina] = useState(1);

  const { dados: eventos } = useCarregar(() => listarEventos(), []);
  const { dados, erro, carregando } = useCarregar(
    () =>
      listarPedidos({
        evento_id: eventoId ? Number(eventoId) : undefined,
        tipo_pedido: tipo || undefined,
        status_pagamento: status || undefined,
        busca: buscaAplicada || undefined,
        page: pagina,
      }),
    [eventoId, tipo, status, buscaAplicada, pagina],
  );
  const nomeEvento = (id: number) => eventos?.find((e) => e.id === id)?.nome_evento ?? `Evento ${id}`;
  const mudar = (fn: (v: string) => void) => (e: { target: { value: string } }) => (fn(e.target.value), setPagina(1));

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-titulo-pagina">Pedidos e pagamentos</h1>
      <Cartao className="grid gap-4 sm:grid-cols-4">
        <Selecao
          rotulo="Evento"
          value={eventoId}
          onChange={mudar(setEventoId)}
          vazio="Todos"
          opcoes={Object.fromEntries((eventos ?? []).map((e) => [String(e.id), e.nome_evento]))}
        />
        <Selecao rotulo="Tipo" value={tipo} onChange={mudar(setTipo)} vazio="Todos" opcoes={TIPOS_EVENTO} />
        <Selecao rotulo="Pagamento" value={status} onChange={mudar(setStatus)} vazio="Todos" opcoes={STATUS_PAGAMENTO} />
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPagina(1);
            setBuscaAplicada(busca);
          }}
          className="flex flex-col gap-1.5 text-corpo-sm font-medium"
        >
          Buscar
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="PED-000001, nome ou e-mail"
            className="rounded-input border-[1.5px] border-divisor px-3 py-2"
          />
        </form>
      </Cartao>
      <Alerta tipo="erro">{erro}</Alerta>
      {carregando && !dados && <Carregando />}
      {dados?.data.length === 0 && <Vazio>Nenhum pedido encontrado.</Vazio>}
      {!!dados?.data.length && (
        <Cartao className="overflow-x-auto p-0">
          <table className="w-full text-left text-corpo-sm">
            <thead className="bg-fundo text-texto-secundario">
              <tr>
                <th className="px-4 py-3">Pedido</th>
                <th>Evento</th>
                <th>Comprador / padrinho</th>
                <th>Valor</th>
                <th>Pagamento</th>
                <th>Criado em</th>
              </tr>
            </thead>
            <tbody>
              {dados.data.map((p) => (
                <tr key={p.id} className="border-t border-divisor hover:bg-fundo">
                  <td className="px-4 py-3">
                    <Link href={ROTAS.admin.pedido(p.id)} className="font-bold text-secundaria hover:underline">
                      {p.codigo}
                    </Link>
                    <p className="text-xs text-texto-secundario">{TIPOS_EVENTO[p.tipo_pedido]}</p>
                  </td>
                  <td>{nomeEvento(p.evento_id)}</td>
                  <td>
                    {p.nome_completo}
                    <p className="text-xs text-texto-secundario">{p.email}</p>
                  </td>
                  <td>{reais(p.valor_total)}</td>
                  <td>
                    <Badge cor={corDaSituacao(p.status_pagamento)}>{STATUS_PAGAMENTO[p.status_pagamento]}</Badge>
                    {p.retirado_em && <p className="text-xs text-primaria">retirado</p>}
                  </td>
                  <td className="text-xs">{dataHora(p.criado_em)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Cartao>
      )}
      {dados && <Paginacao pagina={pagina} totalPaginas={dados.meta.totalPages} aoMudar={setPagina} />}
    </div>
  );
}

export default function PaginaPedidos() {
  return (
    <Suspense fallback={<Carregando />}>
      <Pedidos />
    </Suspense>
  );
}
