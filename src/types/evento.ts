export type CategoriaEvento = "Todos" | "Bazar" | "Apadrinhamento";

export interface Evento {
  id: string;
  titulo: string;
  status: string;
  categoria: Exclude<CategoriaEvento, "Todos">;
  imagem?: string;
}