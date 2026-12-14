export const categorias = [
  "Todas",
  "Roupa infantil",
  "Roupa adulta",
  "Calçados",
  "Brinquedos e livros",
] as const;

export type Categoria = (typeof categorias)[number];

export type Produto = {
  id: number;
  nome: string;
  detalhes: string;
  preco: number;
  categoria: Exclude<Categoria, "Todas">;
  imagem?: string;
};

export const produtos: Produto[] = [
  {
    id: 1,
    nome: "Casaco infantil 8 anos",
    detalhes: "Usado · Bom estado",
    preco: 15,
    categoria: "Roupa infantil",
  },
  {
    id: 2,
    nome: "Tênis nº 37",
    detalhes: "Novo · Com etiqueta",
    preco: 25,
    categoria: "Calçados",
  },
  {
    id: 3,
    nome: "Kit de livros infantis",
    detalhes: "Usado · 4 volumes",
    preco: 10,
    categoria: "Brinquedos e livros",
  },
];

export function formatarPreco(valor: number) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}