// Caminhos das telas, escritos uma vez só.
export const ROTAS = {
  inicio: "/",
  evento: (id: number) => `/eventos/${id}`,
  item: (id: number) => `/itens/${id}`,
  apadrinhamento: (id: number) => `/apadrinhamentos/${id}`,
  carrinho: "/carrinho",
  checkout: "/checkout",
  pedido: (token: string) => `/pedidos/${token}`,
  admin: {
    inicio: "/admin",
    novoEvento: "/admin/eventos/novo",
    evento: (id: number) => `/admin/eventos/${id}`,
    editarEvento: (id: number, etapa = 2) => `/admin/eventos/${id}/editar?etapa=${etapa}`,
    novoItem: (eventoId: number) => `/admin/eventos/${eventoId}/itens/novo`,
    item: (id: number) => `/admin/itens/${id}`,
    novoApadrinhamento: (eventoId: number) => `/admin/eventos/${eventoId}/apadrinhamentos/novo`,
    apadrinhamento: (id: number) => `/admin/apadrinhamentos/${id}`,
    pedidos: "/admin/pedidos",
    pedido: (id: number) => `/admin/pedidos/${id}`,
  },
} as const;
