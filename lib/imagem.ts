import { API_URL } from "@/services/api";

// A API guarda o caminho relativo (/uploads/x.png). Aqui vira endereço completo.
export function urlImagem(caminho: string | null | undefined): string | null {
  if (!caminho) return null;
  return caminho.startsWith("http") ? caminho : `${API_URL}${caminho}`;
}
