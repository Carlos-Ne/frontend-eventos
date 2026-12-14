import { createContext, useContext } from "react";
import type { Produto } from "./produto";

export type ItemCarrinho = {
  produto: Produto;
  selecionado: boolean;
};

export type CarrinhoContextValue = {
  itens: ItemCarrinho[];
  selecionados: ItemCarrinho[];
  total: number;
  todosSelecionados: boolean;
  noCarrinho: (id: number) => boolean;
  adicionar: (produto: Produto) => void;
  remover: (id: number) => void;
  alternar: (id: number) => void;
  alternarTodos: () => void;
  removerSelecionados: () => void;
  finalizarCompra: () => void;
};

export const CarrinhoContext = createContext<CarrinhoContextValue | null>(null);

export function useCarrinho() {
  const ctx = useContext(CarrinhoContext);
  if (!ctx) {
    throw new Error("useCarrinho precisa estar dentro de CarrinhoProvider");
  }
  return ctx;
}