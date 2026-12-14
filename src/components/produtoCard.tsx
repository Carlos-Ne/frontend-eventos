import type { Produto } from "../data/produto";

type Props = {
  produto: Produto;
  onAdicionar: (id: number) => void;
};

export default function ProdutoCard({ produto, onAdicionar }: Props) {
  const preco = produto.preco.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

  return (
    <article className="card">
      {produto.imagem ? (
        <img src={produto.imagem} alt={produto.nome} className="card-image" />
      ) : (
        <div className="card-image">foto</div>
      )}

      <h3 className="card-title">{produto.nome}</h3>
      <p className="card-text">{produto.detalhes}</p>
      <p className="produto-preco">{preco}</p>

      <div className="produto-actions">
        <button
          type="button"
          className="btn btn-primary btn-block"
          onClick={() => onAdicionar(produto.id)}
        >
          Adicionar ao carrinho
        </button>
      </div>
    </article>
  );
}