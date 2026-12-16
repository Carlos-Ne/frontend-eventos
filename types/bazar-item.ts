import { ImagemResumo } from "./comum";

export type StatusItem = "DISPONIVEL" | "ESGOTADO" | "INATIVO";

export type BazarItem = {
  id: number;
  evento_id: number;
  nome: string;
  descricao: string | null;
  preco: number; // centavos
  categoria: string;
  qualidade: string;
  quantidade_disponivel: number;
  status: StatusItem;
  imagens: ImagemResumo[];
};

export type DadosBazarItem = {
  nome?: string;
  descricao?: string | null;
  preco?: number;
  categoria?: string;
  qualidade?: string;
  quantidade_disponivel?: number;
  status?: "DISPONIVEL" | "INATIVO";
  imagem_ids?: number[];
};
