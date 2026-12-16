"use client";
// =================================================================
// TELA: Carrinho (checkbox por item, "Selecionar todos", total dinâmico)
// Figma: "Bazar Beneficente de Natal · Carrinho".
// =================================================================
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CabecalhoCliente, Conteudo, Rodape } from "@/components/layout/CabecalhoCliente";
import { Alerta, Carregando, Vazio } from "@/components/ui/Avisos";
import { Botao, BotaoLink } from "@/components/ui/Botao";
import { Cartao } from "@/components/ui/Cartao";
import { Moldura } from "@/components/ui/Imagem";
import { CATEGORIAS, QUALIDADES } from "@/constants/opcoes";
import { ROTAS } from "@/constants/rotas";
import { useCarrinho } from "@/hooks/useCarrinho";
import { reais } from "@/lib/formatar";

export default function PaginaCarrinho() {
  const router = useRouter();
  const { carrinho, pronto, atualizar, remover, marcarTodos, removerSelecionados } = useCarrinho();
  const [erro, setErro] = useState<string | null>(null);
  const itens = carrinho?.itens ?? [];
  const marcados = itens.filter((i) => i.selecionado).length;
  const todosMarcados = itens.length > 0 && marcados === itens.length;

  async function executar(acao: () => Promise<void>) {
    setErro(null);
    try {
      await acao();
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  return (
    <>
      <CabecalhoCliente
        titulo="Carrinho"
        voltar={
          carrinho?.evento_id
            ? { href: ROTAS.evento(carrinho.evento_id), texto: "Voltar ao bazar" }
            : { href: ROTAS.inicio, texto: "Eventos" }
        }
        semCarrinho
        direita={
          carrinho?.evento_id ? (
            <BotaoLink href={ROTAS.evento(carrinho.evento_id)} variante="link">
              Continuar comprando
            </BotaoLink>
          ) : undefined
        }
      />
      <Conteudo>
        {!pronto ? (
          <Carregando />
        ) : itens.length === 0 ? (
          <Vazio>Seu carrinho está vazio.</Vazio>
        ) : (
          <div className="grid gap-6 md:grid-cols-[1fr_320px]">
            <div className="flex flex-col gap-4">
              <Cartao className="flex items-center justify-between py-3">
                <label className="flex items-center gap-3 text-corpo-sm font-medium">
                  <input
                    type="checkbox"
                    className="size-4 accent-primaria"
                    checked={todosMarcados}
                    onChange={() => executar(() => marcarTodos(!todosMarcados))}
                  />
                  Selecionar todos ({marcados} de {itens.length})
                </label>
                <button
                  onClick={() => executar(removerSelecionados)}
                  className="text-corpo-sm text-secundaria hover:underline cursor-pointer"
                  disabled={marcados === 0}
                >
                  Remover selecionados
                </button>
              </Cartao>
              <Alerta tipo="erro">{erro}</Alerta>
              {carrinho!.avisos.map((a) => (
                <Alerta key={a} tipo="aviso">
                  {a}
                </Alerta>
              ))}
              <Cartao className="flex flex-col divide-y divide-divisor">
                {itens.map((linha) => (
                  <div key={linha.id} className="flex items-center gap-4 py-4">
                    <input
                      type="checkbox"
                      className="size-4 accent-primaria"
                      checked={linha.selecionado}
                      onChange={() => executar(() => atualizar(linha.id, { selecionado: !linha.selecionado }))}
                    />
                    <Moldura caminho={linha.item.imagem_url} alt="foto" className="size-20 shrink-0" />
                    <div className="flex-1">
                      <p className="font-bold">{linha.item.nome}</p>
                      <p className="text-xs text-texto-secundario">
                        {QUALIDADES[linha.item.qualidade]} · {CATEGORIAS[linha.item.categoria]}
                      </p>
                      <div className="mt-1 flex items-center gap-2 text-xs">
                        Quantidade:
                        <select
                          value={linha.quantidade}
                          onChange={(e) => executar(() => atualizar(linha.id, { quantidade: Number(e.target.value) }))}
                          className="rounded border border-divisor px-1"
                        >
                          {Array.from({ length: Math.max(linha.item.quantidade_disponivel, linha.quantidade, 1) }, (_, i) => i + 1).map(
                            (n) => (
                              <option key={n}>{n}</option>
                            ),
                          )}
                        </select>
                        <span className="text-texto-secundario">· {linha.item.quantidade_disponivel} disponível(is)</span>
                      </div>
                      <button
                        onClick={() => executar(() => remover(linha.id))}
                        className="mt-1 text-xs text-secundaria hover:underline cursor-pointer"
                      >
                        Remover
                      </button>
                    </div>
                    <span className="font-extrabold">{reais(linha.item.preco * linha.quantidade)}</span>
                  </div>
                ))}
              </Cartao>
            </div>
            <Cartao className="flex flex-col gap-3 self-start">
              <h2 className="font-bold">Resumo da compra</h2>
              <div className="flex justify-between text-corpo-sm text-texto-secundario">
                <span>Itens selecionados ({carrinho!.quantidade_selecionada})</span>
                <span>{reais(carrinho!.total_selecionado)}</span>
              </div>
              <div className="flex justify-between text-corpo-sm text-texto-secundario">
                <span>Retirada na Casa</span>
                <span className="text-primaria">Grátis</span>
              </div>
              <div className="flex items-end justify-between border-t border-divisor pt-3">
                <span className="font-bold">Total</span>
                <span className="text-titulo-pagina">{reais(carrinho!.total_selecionado)}</span>
              </div>
              <p className="text-xs text-texto-secundario">O total muda conforme você marca ou desmarca os itens.</p>
              <Botao disabled={carrinho!.quantidade_selecionada === 0} onClick={() => router.push(`${ROTAS.checkout}?origem=carrinho`)}>
                Comprar ({carrinho!.quantidade_selecionada})
              </Botao>
            </Cartao>
          </div>
        )}
      </Conteudo>
      <Rodape />
    </>
  );
}
