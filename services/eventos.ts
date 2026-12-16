// Rotas públicas: eventos, vitrine do bazar e pedidos escolares.
import { Apadrinhamento } from "@/types/apadrinhamento";
import { BazarItem } from "@/types/bazar-item";
import { Pagina } from "@/types/comum";
import { Evento, TipoEvento } from "@/types/evento";
import { consulta, requisicao } from "./api";

export function listarEventosAbertos(tipo?: TipoEvento) {
  return requisicao<Evento[]>(`/eventos${consulta({ tipo_evento: tipo })}`);
}

export function buscarEvento(id: number) {
  return requisicao<Evento>(`/eventos/${id}`);
}

export type FiltrosVitrine = {
  categoria?: string;
  qualidade?: string;
  busca?: string;
  preco_min?: number;
  preco_max?: number;
  ordenar?: string;
  page?: number;
};

export function listarItensDoBazar(eventoId: number, f: FiltrosVitrine) {
  return requisicao<Pagina<BazarItem>>(`/eventos/${eventoId}/itens${consulta({ ...f, limit: 12 })}`);
}

export function buscarItem(id: number) {
  return requisicao<BazarItem>(`/itens/${id}`);
}

export function listarApadrinhamentos(eventoId: number, situacao: "disponiveis" | "apadrinhados", busca?: string, page = 1) {
  return requisicao<Pagina<Apadrinhamento>>(`/eventos/${eventoId}/apadrinhamentos${consulta({ situacao, busca, page, limit: 12 })}`);
}

export function buscarApadrinhamento(id: number) {
  return requisicao<Apadrinhamento>(`/apadrinhamentos/${id}`);
}
