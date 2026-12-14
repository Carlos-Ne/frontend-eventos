import { useCallback, useMemo, useState, type ReactNode } from "react";
import { CarrinhoContext, type ItemCarrinho } from "./carrinhoContext";
import type { Produto } from "./produto";

export function CarrinhoProvider({ children }: { children: ReactNode }) {
  const [itens, setItens] = useState<ItemCarrinho[]>([]);

  const selecionados = useMemo(
    () => itens.filter((item) => item.selecionado),
    [itens]
  );

  const total = useMemo(
    () => selecionados.reduce((soma, item) => soma + item.produto.preco, 0),
    [selecionados]
  );

  const todosSelecionados =
    itens.length > 0 && selecionados.length === itens.length;

  const noCarrinho = useCallback(
    (id: number) => itens.some((item) => item.produto.id === id),
    [itens]
  );

  const adicionar = useCallback((produto: Produto) => {
    setItens((atual) => {
      if (atual.some((item) => item.produto.id === produto.id)) {
        return atual;
      }
      return [...atual, { produto, selecionado: true }];
    });
  }, []);

  const remover = useCallback((id: number) => {
    setItens((atual) => atual.filter((item) => item.produto.id !== id));
  }, []);

  const alternar = useCallback((id: number) => {
    setItens((atual) =>
      atual.map((item) =>
        item.produto.id === id
          ? { ...item, selecionado: !item.selecionado }
          : item
      )
    );
  }, []);

  const alternarTodos = useCallback(() => {
    setItens((atual) => {
      const marcarTodos = !(
        atual.length > 0 && atual.every((item) => item.selecionado)
      );
      return atual.map((item) => ({ ...item, selecionado: marcarTodos }));
    });
  }, []);

  const removerSelecionados = useCallback(() => {
    setItens((atual) => atual.filter((item) => !item.selecionado));
  }, []);

  const finalizarCompra = useCallback(() => {
    setItens((atual) => {
      const comprados = atual.filter((item) => item.selecionado);
      if (comprados.length === 0) return atual;

      alert(`Compra de ${comprados.length} item(ns) realizada!`);
      return atual.filter((item) => !item.selecionado);
    });
  }, []);

  const value = useMemo(
    () => ({
      itens,
      selecionados,
      total,
      todosSelecionados,
      noCarrinho,
      adicionar,
      remover,
      alternar,
      alternarTodos,
      removerSelecionados,
      finalizarCompra,
    }),
    [
      itens,
      selecionados,
      total,
      todosSelecionados,
      noCarrinho,
      adicionar,
      remover,
      alternar,
      alternarTodos,
      removerSelecionados,
      finalizarCompra,
    ]
  );

  return (
    <CarrinhoContext.Provider value={value}>
      {children}
    </CarrinhoContext.Provider>
  );
}