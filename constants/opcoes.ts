// Rótulos em português para os valores que a API devolve.
export const CATEGORIAS: Record<string, string> = {
  ROUPA_INFANTIL: "Roupa infantil",
  ROUPA_ADULTA: "Roupa adulta",
  CALCADOS: "Calçados",
  BRINQUEDOS_LIVROS: "Brinquedos e livros",
  ACESSORIOS: "Acessórios",
  OUTROS: "Outros",
};

export const QUALIDADES: Record<string, string> = {
  NOVO: "Novo",
  BOM_ESTADO: "Bom estado",
  USADO: "Usado",
};

export const TIPOS_EVENTO: Record<string, string> = {
  BAZAR: "Bazar beneficente",
  APADRINHAMENTO: "Apadrinhamento escolar",
};

export const SITUACOES_EVENTO: Record<string, string> = {
  RASCUNHO: "Rascunho · não publicado",
  AGENDADO: "Publicado · começa em breve",
  ABERTO: "Ativo",
  ENCERRADO: "Encerrado",
  CANCELADO: "Cancelado",
};

export const STATUS_ITEM: Record<string, string> = {
  DISPONIVEL: "Disponível",
  ESGOTADO: "Esgotado",
  INATIVO: "Inativo",
};

export const STATUS_APADRINHAMENTO: Record<string, string> = {
  DISPONIVEL: "Disponível",
  RESERVADO: "Reservado",
  APADRINHADO: "Apadrinhado",
  ENTREGUE: "Entregue",
  CANCELADO: "Cancelado",
};

export const STATUS_PAGAMENTO: Record<string, string> = {
  PENDENTE: "Aguardando pagamento",
  PAGO: "Pago",
  CANCELADO: "Cancelado",
  EXPIRADO: "Expirado",
  ESTORNADO: "Estornado",
};

export const ORDENACOES: Record<string, string> = {
  recentes: "Mais recentes",
  menor_preco: "Menor preço",
  maior_preco: "Maior preço",
  nome: "Nome (A–Z)",
};
