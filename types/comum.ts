// Formatos que se repetem em várias respostas da API.
export type Pagina<T> = {
  data: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
};

export type ImagemResumo = { id: number; url_imagem: string; ordem: number };

export type Imagem = {
  id: number;
  url_imagem: string;
  nome_arquivo: string;
  mime_type: string;
  tamanho_bytes: number;
};
