import { useMemo, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import FiltrosBazar from "../../components/filtrosBazar";
import ProdutoCard from "../../components/produtoCard";
import { useCarrinho } from "../../data/carrinhoContext";
import { produtos, type Categoria } from "../../data/produto";

type Ordem = "recentes" | "menor" | "maior";

export default function BazarVitrine() {
  const [categoria, setCategoria] = useState<Categoria>("Todas");
  const [precoMax, setPrecoMax] = useState(100);
  const [busca, setBusca] = useState("");
  const [ordem, setOrdem] = useState<Ordem>("recentes");

  const { itens, noCarrinho, adicionar } = useCarrinho();

  const { id } = useParams();
  const navigate = useNavigate();

  const lista = useMemo(() => {
    const termo = busca.trim().toLowerCase();

    return produtos
      .filter((p) => categoria === "Todas" || p.categoria === categoria)
      .filter((p) => p.preco <= precoMax)
      .filter((p) => !termo || p.nome.toLowerCase().includes(termo))
      .sort((a, b) => {
        if (ordem === "menor") return a.preco - b.preco;
        if (ordem === "maior") return b.preco - a.preco;
        return b.id - a.id;
      });
  }, [categoria, precoMax, busca, ordem]);

  return (
    <>
      <div className="border-y border-slate-100 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-6 px-6 py-3">
          <Link to="/eventos" className="topbar-back shrink-0">
            ← Eventos
          </Link>

          <h1 className="topbar-title shrink-0">Bazar Beneficente de Natal</h1>

          <div className="topbar-actions">
            <input
              type="search"
              className="input"
              placeholder="Buscar roupas e itens"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
            <button type="button" className="btn btn-dark shrink-0"
              onClick={() => navigate(`/bazar/${id}/carrinho`)}>
                Carrinho ({itens.length})
            </button>
          </div>
        </div>
      </div>

      <div className="bazar-layout">
        <FiltrosBazar
          categoria={categoria}
          onCategoria={setCategoria}
          precoMax={precoMax}
          onPrecoMax={setPrecoMax}
        />

        <main className="bazar-content">
          <div className="bazar-toolbar">
            <span className="bazar-count">
              {lista.length}{" "}
              {lista.length === 1 ? "item disponível" : "itens disponíveis"}
            </span>

            <select
              className="btn btn-outline"
              value={ordem}
              onChange={(e) => setOrdem(e.target.value as Ordem)}
            >
              <option value="recentes">Ordenar: Mais recentes</option>
              <option value="menor">Ordenar: Menor preço</option>
              <option value="maior">Ordenar: Maior preço</option>
            </select>
          </div>

          <section className="produtos-grid">
            {lista.map((p) => (
              <ProdutoCard
                key={p.id}
                produto={p}
                jaNoCarrinho={noCarrinho(p.id)}
                onAdicionar={adicionar}
              />
            ))}
          </section>
        </main>
      </div>
    </>
  );
}