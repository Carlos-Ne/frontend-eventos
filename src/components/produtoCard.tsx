import { formatarPreco, type Produto } from "../data/produto";

type Props = {
  produto: Produto;
  jaNoCarrinho: boolean;
  onAdicionar: (produto: Produto) => void;
};

export default function ProdutoCard({
  produto,
  jaNoCarrinho,
  onAdicionar,
}: Props) {
  return (
    <article className="card">
      {produto.imagem ? (
        <img src={produto.imagem} alt={produto.nome} className="card-image" />
      ) : (
        <div className="card-image">foto</div>
      )}

      <h3 className="card-title">{produto.nome}</h3>
      <p className="card-text">{produto.detalhes}</p>
      <p className="produto-preco">{formatarPreco(produto.preco)}</p>

      <div className="produto-actions">
        <button
          type="button"
          className="btn btn-primary btn-block disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
          disabled={jaNoCarrinho}
          onClick={() => onAdicionar(produto)}
        >
          {jaNoCarrinho ? "No carrinho" : "Adicionar ao carrinho"}
        </button>
      </div>
    </article>
  );
}