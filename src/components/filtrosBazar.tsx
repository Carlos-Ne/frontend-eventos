import { categorias, type Categoria } from "../data/produto";

type Props = {
  categoria: Categoria;
  onCategoria: (c: Categoria) => void;
  precoMax: number;
  onPrecoMax: (v: number) => void;
};

export default function FiltrosBazar({
  categoria,
  onCategoria,
  precoMax,
  onPrecoMax,
}: Props) {
  return (
    <aside className="sidebar">
      <h2 className="sidebar-title">Filtros</h2>

      <div className="sidebar-group">
        {categorias.map((c) => (
          <label key={c} className="radio-item">
            <input
              type="radio"
              name="categoria"
              checked={categoria === c}
              onChange={() => onCategoria(c)}
            />
            <span>{c}</span>
          </label>
        ))}
      </div>

      <h2 className="sidebar-title">Faixa de preço</h2>
      <input
        type="range"
        min={0}
        max={100}
        value={precoMax}
        onChange={(e) => onPrecoMax(Number(e.target.value))}
        className="range"
      />
      <p className="range-label">R$ 0 – R$ {precoMax}</p>
    </aside>
  );
}