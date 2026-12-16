"use client";
// Vitrine do bazar: filtros por categoria e faixa de preço, busca,
// ordenação e páginas. Figma: "Bazar Beneficente de Natal".
import Link from "next/link";
import { useState } from "react";
import { Alerta, Carregando, Vazio } from "@/components/ui/Avisos";
import { Botao } from "@/components/ui/Botao";
import { Cartao } from "@/components/ui/Cartao";
import { Moldura } from "@/components/ui/Imagem";
import { Paginacao } from "@/components/ui/Paginacao";
import { CATEGORIAS, ORDENACOES, QUALIDADES } from "@/constants/opcoes";
import { ROTAS } from "@/constants/rotas";
import { useCarregar } from "@/hooks/useCarregar";
import { useCarrinho } from "@/hooks/useCarrinho";
import { reais } from "@/lib/formatar";
import { listarItensDoBazar } from "@/services/eventos";
import { Evento } from "@/types/evento";

const FAIXAS: Record<string, [number | undefined, number | undefined]> = {
  "": [undefined, undefined],
  ate20: [undefined, 2000],
  "20a50": [2000, 5000],
  "50a100": [5000, 10000],
};

export function VitrineBazar({ evento }: { evento: Evento }) {
  const [categorias, setCategorias] = useState<string[]>([]);
  const [faixa, setFaixa] = useState("");
  const [busca, setBusca] = useState("");
  const [buscaAplicada, setBuscaAplicada] = useState("");
  const [ordenar, setOrdenar] = useState("recentes");
  const [pagina, setPagina] = useState(1);
  const [mensagem, setMensagem] = useState<{ tipo: "sucesso" | "erro"; texto: string } | null>(null);
  const { adicionar } = useCarrinho();
  const podeComprar = evento.situacao === "ABERTO";

  const { dados, erro, carregando } = useCarregar(
    () =>
      listarItensDoBazar(evento.id, {
        categoria: categorias.join(",") || undefined,
        preco_min: FAIXAS[faixa][0],
        preco_max: FAIXAS[faixa][1],
        busca: buscaAplicada || undefined,
        ordenar,
        page: pagina,
      }),
    [evento.id, categorias, faixa, buscaAplicada, ordenar, pagina],
  );

  async function adicionarAoCarrinho(itemId: number, nome: string) {
    try {
      await adicionar(itemId);
      setMensagem({ tipo: "sucesso", texto: `"${nome}" foi para o carrinho.` });
    } catch (e) {
      setMensagem({ tipo: "erro", texto: (e as Error).message });
    }
  }

  const alternarCategoria = (c: string) => {
    setPagina(1);
    setCategorias((atual) => (atual.includes(c) ? atual.filter((x) => x !== c) : [...atual, c]));
  };

  return (
    <div className="grid gap-6 md:grid-cols-[220px_1fr]">
      <aside className="flex flex-col gap-5">
        <div>
          <h3 className="mb-2 font-bold">Filtros</h3>
          {Object.entries(CATEGORIAS).map(([valor, texto]) => (
            <label key={valor} className="flex items-center gap-2 py-1 text-corpo-sm">
              <input
                type="checkbox"
                checked={categorias.includes(valor)}
                onChange={() => alternarCategoria(valor)}
                className="accent-primaria"
              />
              {texto}
            </label>
          ))}
        </div>
        <div>
          <h3 className="mb-2 font-bold">Faixa de preço</h3>
          {[
            ["", "Todas"],
            ["ate20", "Até R$ 20"],
            ["20a50", "R$ 20 a R$ 50"],
            ["50a100", "R$ 50 a R$ 100"],
          ].map(([valor, texto]) => (
            <label key={valor} className="flex items-center gap-2 py-1 text-corpo-sm">
              <input
                type="radio"
                name="faixa"
                checked={faixa === valor}
                onChange={() => (setFaixa(valor), setPagina(1))}
                className="accent-primaria"
              />
              {texto}
            </label>
          ))}
        </div>
      </aside>

      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <form
            className="flex flex-1 gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              setPagina(1);
              setBuscaAplicada(busca);
            }}
          >
            <input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar roupas e itens"
              className="flex-1 rounded-input border-[1.5px] border-divisor bg-superficie px-3 py-2 text-corpo-sm"
            />
            <Botao variante="secundaria" type="submit">
              Buscar
            </Botao>
          </form>
          <select
            value={ordenar}
            onChange={(e) => (setOrdenar(e.target.value), setPagina(1))}
            className="rounded-input border-[1.5px] border-divisor bg-superficie px-3 py-2 text-corpo-sm"
          >
            {Object.entries(ORDENACOES).map(([v, t]) => (
              <option key={v} value={v}>
                Ordenar: {t}
              </option>
            ))}
          </select>
        </div>

        {dados && <p className="text-corpo-sm text-texto-secundario">{dados.meta.total} itens disponíveis</p>}
        {mensagem && <Alerta tipo={mensagem.tipo}>{mensagem.texto}</Alerta>}
        <Alerta tipo="erro">{erro}</Alerta>
        {carregando && !dados && <Carregando />}
        {dados?.data.length === 0 && <Vazio>Nenhum item encontrado com esses filtros.</Vazio>}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {dados?.data.map((item) => (
            <Cartao key={item.id} className="flex flex-col gap-2 p-4">
              <Link href={ROTAS.item(item.id)}>
                <Moldura caminho={item.imagens[0]?.url_imagem} alt="foto" className="aspect-square" />
              </Link>
              <Link href={ROTAS.item(item.id)} className="font-bold hover:underline">
                {item.nome}
              </Link>
              <span className="text-xs text-texto-secundario">
                {QUALIDADES[item.qualidade]} · {CATEGORIAS[item.categoria]}
              </span>
              <span className="text-lg font-extrabold text-primaria">{reais(item.preco)}</span>
              <Botao className="mt-auto" disabled={!podeComprar} onClick={() => adicionarAoCarrinho(item.id, item.nome)}>
                Adicionar ao carrinho
              </Botao>
            </Cartao>
          ))}
        </div>
        {dados && <Paginacao pagina={pagina} totalPaginas={dados.meta.totalPages} aoMudar={setPagina} />}
      </section>
    </div>
  );
}
