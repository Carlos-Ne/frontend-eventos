// Carrinho do bazar (identificado pelo token guardado no navegador).
import { Carrinho } from "@/types/carrinho";
import { requisicao } from "./api";

export const criarCarrinho = () => requisicao<Carrinho>("/carrinhos", { metodo: "POST" });
export const buscarCarrinho = (token: string) => requisicao<Carrinho>(`/carrinhos/${token}`);

export const adicionarAoCarrinho = (token: string, item_id: number, quantidade = 1) =>
  requisicao<Carrinho>(`/carrinhos/${token}/itens`, { metodo: "POST", corpo: { item_id, quantidade } });

export const atualizarLinha = (token: string, linhaId: number, dados: { quantidade?: number; selecionado?: boolean }) =>
  requisicao<Carrinho>(`/carrinhos/${token}/itens/${linhaId}`, { metodo: "PATCH", corpo: dados });

export const removerLinha = (token: string, linhaId: number) =>
  requisicao<Carrinho>(`/carrinhos/${token}/itens/${linhaId}`, { metodo: "DELETE" });

export const marcarTodos = (token: string, selecionado: boolean) =>
  requisicao<Carrinho>(`/carrinhos/${token}/selecao`, { metodo: "PATCH", corpo: { selecionado } });

export const removerSelecionados = (token: string) => requisicao<Carrinho>(`/carrinhos/${token}/selecionados`, { metodo: "DELETE" });
