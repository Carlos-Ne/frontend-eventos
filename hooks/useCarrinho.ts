"use client";
// Acesso ao carrinho de qualquer tela (o estado fica no ProvedorCarrinho).
import { useContext } from "react";
import { ContextoCarrinho } from "@/components/layout/ProvedorCarrinho";

export function useCarrinho() {
  const ctx = useContext(ContextoCarrinho);
  if (!ctx) throw new Error("useCarrinho precisa estar dentro do ProvedorCarrinho");
  return ctx;
}
