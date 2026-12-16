import { ImagemResumo } from "./comum";

export type StatusApadrinhamento = "DISPONIVEL" | "RESERVADO" | "APADRINHADO" | "ENTREGUE" | "CANCELADO";

// Versão pública: sem nenhum dado que identifique a criança (LGPD).
export type Apadrinhamento = {
  id: number;
  evento_id: number;
  codigo: string;
  nome_pedido: string;
  produtos_solicitados: string[];
  bilhete: string | null;
  valor: number; // centavos
  status: StatusApadrinhamento;
  tags: string[];
  imagens: ImagemResumo[];
  codigo_crianca_core?: string | null; // só no admin
};

export type DadosApadrinhamento = {
  nome_pedido?: string;
  produtos_solicitados?: string[];
  valor?: number;
  bilhete?: string | null;
  tags?: string[];
  imagem_ids?: number[];
  codigo_crianca_core?: string | null;
};
