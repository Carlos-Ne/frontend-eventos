export type CategoriaEvento = "Todos" | "Bazar" | "Apadrinhamento";

export interface Evento {
  id: string;
  titulo: string;
  status: string;
  categoria: Exclude<CategoriaEvento, "Todos">;
  imagem?: string;
}

export interface EventoCliente {
  id: string;
  titulo: string;
  status: string;
  categoria: Exclude<CategoriaEvento, "Todos">;
  imagem?: string;
}