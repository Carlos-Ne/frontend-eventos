import { ImagemResumo } from "./comum";

export type TipoEvento = "BAZAR" | "APADRINHAMENTO";
export type StatusEvento = "RASCUNHO" | "PUBLICADO" | "ENCERRADO" | "CANCELADO";
export type SituacaoEvento = "RASCUNHO" | "AGENDADO" | "ABERTO" | "ENCERRADO" | "CANCELADO";

export type ResumoEvento = {
  itens_total: number;
  itens_disponiveis: number;
  apadrinhamentos_total: number;
  apadrinhamentos_disponiveis: number;
  apadrinhamentos_concluidos: number;
  pedidos_pagos: number;
  valor_arrecadado: number;
};

export type Evento = {
  id: number;
  tipo_evento: TipoEvento;
  nome_evento: string;
  descricao: string | null;
  data_inicio: string;
  data_fim: string;
  status_evento: StatusEvento;
  situacao: SituacaoEvento;
  imagem_capa_id: number | null;
  imagem_capa: ImagemResumo | null;
  local_retirada: string | null;
  instrucoes_retirada: string | null;
  publicado_em: string | null;
  resumo: ResumoEvento;
};

export type DadosEvento = {
  tipo_evento?: TipoEvento;
  nome_evento?: string;
  descricao?: string | null;
  data_inicio?: string;
  data_fim?: string;
  imagem_capa_id?: number | null;
  local_retirada?: string | null;
  instrucoes_retirada?: string | null;
};

export type RevisaoPublicacao = {
  pode_publicar: boolean;
  checklist: { texto: string; ok: boolean; obrigatorio: boolean }[];
};
