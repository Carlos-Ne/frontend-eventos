"use client";
// Busca dados da API e controla "carregando" e "erro".
// Uso: const { dados, erro, carregando, recarregar } = useCarregar(() => buscarEvento(id), [id])
// A busca roda de novo sempre que algum valor de `deps` muda.
import { DependencyList, useCallback, useEffect, useRef, useState } from "react";

export function useCarregar<T>(buscar: () => Promise<T>, deps: DependencyList) {
  const [dados, setDados] = useState<T | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(true);

  // Guarda sempre a versão mais nova da função de busca.
  const buscarAtual = useRef(buscar);
  useEffect(() => {
    buscarAtual.current = buscar;
  });

  useEffect(() => {
    let ativo = true;
    buscarAtual
      .current()
      .then((d) => ativo && (setDados(d), setErro(null)))
      .catch((e: Error) => ativo && setErro(e.message))
      .finally(() => ativo && setCarregando(false));
    return () => {
      ativo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- as dependências vêm de quem chama
  }, deps);

  // Busca de novo na hora (ex.: depois de salvar algo).
  const recarregar = useCallback(async () => {
    setCarregando(true);
    try {
      setDados(await buscarAtual.current());
      setErro(null);
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setCarregando(false);
    }
  }, []);

  return { dados, setDados, erro, carregando, recarregar };
}
