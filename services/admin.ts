// Rotas do admin (todas enviam o token do login).
import { Apadrinhamento, DadosApadrinhamento } from "@/types/apadrinhamento";
import { BazarItem, DadosBazarItem } from "@/types/bazar-item";
import { Imagem, Pagina } from "@/types/comum";
import { DadosEvento, Evento, RevisaoPublicacao, TipoEvento } from "@/types/evento";
import { PedidoAdmin } from "@/types/pedido";
import { consulta, requisicao } from "./api";

const admin = { admin: true } as const;

// ---- Login de desenvolvimento ----
export const modoDeLogin = () => requisicao<{ modo: "core" | "local" }>("/auth/modo");
export const gerarTokenDeTeste = (perfil: string, nome?: string) =>
  requisicao<{ token: string }>("/auth/dev-token", { metodo: "POST", corpo: { perfil, nome } });
export const quemSouEu = () => requisicao<{ id: string; nome?: string; perfil: string }>("/auth/eu", admin);

// ---- Eventos ----
export const listarEventos = (tipo?: TipoEvento) => requisicao<Evento[]>(`/admin/eventos${consulta({ tipo_evento: tipo })}`, admin);
export const buscarEventoAdmin = (id: number) => requisicao<Evento>(`/admin/eventos/${id}`, admin);
export const criarEvento = (d: DadosEvento) => requisicao<Evento>("/admin/eventos", { ...admin, metodo: "POST", corpo: d });
export const atualizarEvento = (id: number, d: DadosEvento) =>
  requisicao<Evento>(`/admin/eventos/${id}`, { ...admin, metodo: "PATCH", corpo: d });
export const revisarEvento = (id: number) => requisicao<RevisaoPublicacao>(`/admin/eventos/${id}/revisao`, admin);
export const mudarSituacaoEvento = (id: number, acao: "publicar" | "encerrar" | "cancelar") =>
  requisicao<Evento>(`/admin/eventos/${id}/${acao}`, { ...admin, metodo: "PATCH" });
export const excluirEvento = (id: number) => requisicao<void>(`/admin/eventos/${id}`, { ...admin, metodo: "DELETE" });

// ---- Itens do bazar ----
export const listarItensAdmin = (eventoId: number, page = 1, busca?: string) =>
  requisicao<Pagina<BazarItem>>(`/admin/eventos/${eventoId}/itens${consulta({ page, busca, limit: 20 })}`, admin);
export const buscarItemAdmin = (id: number) => requisicao<BazarItem>(`/admin/itens/${id}`, admin);
export const criarItem = (eventoId: number, d: DadosBazarItem) =>
  requisicao<BazarItem>(`/admin/eventos/${eventoId}/itens`, { ...admin, metodo: "POST", corpo: d });
export const atualizarItem = (id: number, d: DadosBazarItem) =>
  requisicao<BazarItem>(`/admin/itens/${id}`, { ...admin, metodo: "PATCH", corpo: d });
export const excluirItem = (id: number) => requisicao<void>(`/admin/itens/${id}`, { ...admin, metodo: "DELETE" });

// ---- Pedidos escolares ----
export const listarApadrinhamentosAdmin = (eventoId: number, page = 1, busca?: string) =>
  requisicao<Pagina<Apadrinhamento>>(`/admin/eventos/${eventoId}/apadrinhamentos${consulta({ page, busca, limit: 20 })}`, admin);
export const buscarApadrinhamentoAdmin = (id: number) => requisicao<Apadrinhamento>(`/admin/apadrinhamentos/${id}`, admin);
export const criarApadrinhamento = (eventoId: number, d: DadosApadrinhamento) =>
  requisicao<Apadrinhamento>(`/admin/eventos/${eventoId}/apadrinhamentos`, { ...admin, metodo: "POST", corpo: d });
export const atualizarApadrinhamento = (id: number, d: DadosApadrinhamento) =>
  requisicao<Apadrinhamento>(`/admin/apadrinhamentos/${id}`, { ...admin, metodo: "PATCH", corpo: d });
export const mudarSituacaoApadrinhamento = (id: number, acao: "entregar" | "cancelar") =>
  requisicao<Apadrinhamento>(`/admin/apadrinhamentos/${id}/${acao}`, { ...admin, metodo: "PATCH" });
export const excluirApadrinhamento = (id: number) => requisicao<void>(`/admin/apadrinhamentos/${id}`, { ...admin, metodo: "DELETE" });

// ---- Imagens (upload) ----
export function enviarImagem(arquivo: File) {
  const formulario = new FormData();
  formulario.append("arquivo", arquivo);
  return requisicao<Imagem>("/admin/imagens", { ...admin, metodo: "POST", formulario });
}

// ---- Pedidos ----
export type FiltrosPedidos = { evento_id?: number; tipo_pedido?: string; status_pagamento?: string; busca?: string; page?: number };
export const listarPedidos = (f: FiltrosPedidos) => requisicao<Pagina<PedidoAdmin>>(`/admin/pedidos${consulta(f)}`, admin);
export const buscarPedidoAdmin = (id: number) => requisicao<PedidoAdmin>(`/admin/pedidos/${id}`, admin);
export const acaoPedido = (id: number, acao: "confirmar-pagamento" | "cancelar" | "retirada") =>
  requisicao<PedidoAdmin>(`/admin/pedidos/${id}/${acao}`, { ...admin, metodo: "PATCH" });
export const sincronizarPedido = (id: number) => requisicao<PedidoAdmin>(`/admin/pedidos/${id}/sincronizar`, { ...admin, metodo: "POST" });
export const reenviarEmail = (id: number) =>
  requisicao<{ mensagem: string }>(`/admin/pedidos/${id}/reenviar-email`, { ...admin, metodo: "POST" });
