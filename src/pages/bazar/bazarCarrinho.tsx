import { Link, useParams, useNavigate } from "react-router-dom";
import { useCarrinho } from "../../data/carrinhoContext";
import { formatarPreco } from "../../data/produto";

export default function Carrinho() {
  const navigate = useNavigate();
  const { id } = useParams();
  const eventoId = id ?? "1";
  const {
    itens,
    selecionados,
    total,
    todosSelecionados,
    alternar,
    alternarTodos,
    remover,
    removerSelecionados,
  } = useCarrinho();

  return (
    <>
      <header className="topbar">
        <Link to={`/eventos/${eventoId}`} className="topbar-back">
          ← Voltar ao bazar
        </Link>
        <h1 className="topbar-title">Bazar Beneficente de Natal · Carrinho</h1>

        <div className="topbar-actions">
          <Link to={`/eventos/${eventoId}`} className="link-action">
            Continuar comprando
          </Link>
        </div>
      </header>

      <div className="carrinho-layout">
        <div className="carrinho-main">
          {/* Barra "Selecionar todos" */}
          <div className="panel panel-bar">
            <label className="check-label">
              <input
                type="checkbox"
                className="checkbox"
                checked={todosSelecionados}
                onChange={alternarTodos}
              />
              Selecionar todos ({selecionados.length} de {itens.length})
            </label>

            <button className="link-action" onClick={removerSelecionados}>
              Remover selecionados
            </button>
          </div>

          {/* Lista de itens */}
          <div className="panel">
            {itens.length === 0 && (
              <p className="cart-empty">Seu carrinho está vazio.</p>
            )}

            {itens.map(({ produto, selecionado }) => (
              <div key={produto.id} className="cart-item">
                <input
                  type="checkbox"
                  className="checkbox"
                  checked={selecionado}
                  onChange={() => alternar(produto.id)}
                />

                <div className="cart-item-image">foto</div>

                <div className="cart-item-info">
                  <h3 className="cart-item-title">{produto.nome}</h3>
                  <p className="cart-item-meta">
                    {produto.detalhes} · {produto.categoria}
                  </p>
                  <p className="cart-item-meta">Peça única · 1 disponível</p>
                  <button
                    className="link-action self-start"
                    onClick={() => remover(produto.id)}
                  >
                    Remover
                  </button>
                </div>

                <span className="cart-item-price">
                  {formatarPreco(produto.preco)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Resumo da compra */}
        <aside className="resumo">
          <h2 className="resumo-title">Resumo da compra</h2>

          <div className="resumo-row">
            <span>Itens selecionados ({selecionados.length})</span>
            <span>{formatarPreco(total)}</span>
          </div>
          <div className="resumo-row">
            <span>Retirada na casa</span>
            <span className="resumo-free">Grátis</span>
          </div>

          <div className="resumo-total">
            <span>Total</span>
            <span className="resumo-total-valor">{formatarPreco(total)}</span>
          </div>

          <p className="resumo-note">
            O total muda conforme você marca ou desmarca os itens.
          </p>

          <button
            className="btn btn-primary btn-block py-3"
            disabled={selecionados.length === 0}
            onClick={() => navigate(`/bazar/${eventoId}/carrinho/finalizarcompras`)}
          >
            Comprar ({selecionados.length})
          </button>
        </aside>
      </div>
    </>
  );
}