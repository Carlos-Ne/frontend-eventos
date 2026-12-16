"use client";
// =================================================================
// Guarda o carrinho para todas as telas.
// O carrinho não tem login: o token dele fica no localStorage do
// navegador. Se o token sumir ou não existir mais na API, criamos outro.
// =================================================================
import { createContext, ReactNode, useCallback, useEffect, useState } from "react";
import * as api from "@/services/carrinho";
import { ErroApi } from "@/services/api";
import { Carrinho } from "@/types/carrinho";

const CHAVE = "eventos.carrinho.token";

type ValorContexto = {
  carrinho: Carrinho | null;
  pronto: boolean; // true depois da primeira leitura do carrinho salvo
  adicionar: (itemId: number, quantidade?: number) => Promise<void>;
  atualizar: (linhaId: number, dados: { quantidade?: number; selecionado?: boolean }) => Promise<void>;
  remover: (linhaId: number) => Promise<void>;
  marcarTodos: (selecionado: boolean) => Promise<void>;
  removerSelecionados: () => Promise<void>;
  recarregar: () => Promise<void>;
};

export const ContextoCarrinho = createContext<ValorContexto | null>(null);

function lerToken(): string | null {
  try {
    return localStorage.getItem(CHAVE);
  } catch {
    return null;
  }
}

export function ProvedorCarrinho({ children }: { children: ReactNode }) {
  const [carrinho, setCarrinho] = useState<Carrinho | null>(null);
  const [pronto, setPronto] = useState(false);

  // Devolve o token atual ou cria um carrinho novo.
  const garantirToken = useCallback(async (): Promise<string> => {
    const salvo = lerToken();
    if (salvo) return salvo;
    const novo = await api.criarCarrinho();
    try {
      localStorage.setItem(CHAVE, novo.token);
    } catch {}
    setCarrinho(novo);
    return novo.token;
  }, []);

  const recarregar = useCallback(async () => {
    const token = lerToken();
    try {
      setCarrinho(token ? await api.buscarCarrinho(token) : null);
    } catch (e) {
      if (e instanceof ErroApi && e.status === 404) {
        localStorage.removeItem(CHAVE);
        setCarrinho(null);
      }
    } finally {
      setPronto(true);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- carrega o carrinho salvo ao abrir o site
    void recarregar();
  }, [recarregar]);

  const valor: ValorContexto = {
    carrinho,
    pronto,
    recarregar,
    adicionar: async (itemId, quantidade = 1) => setCarrinho(await api.adicionarAoCarrinho(await garantirToken(), itemId, quantidade)),
    atualizar: async (linhaId, dados) => setCarrinho(await api.atualizarLinha(await garantirToken(), linhaId, dados)),
    remover: async (linhaId) => setCarrinho(await api.removerLinha(await garantirToken(), linhaId)),
    marcarTodos: async (sel) => setCarrinho(await api.marcarTodos(await garantirToken(), sel)),
    removerSelecionados: async () => setCarrinho(await api.removerSelecionados(await garantirToken())),
  };

  return <ContextoCarrinho.Provider value={valor}>{children}</ContextoCarrinho.Provider>;
}
