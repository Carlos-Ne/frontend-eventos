export type StatusPagamento = "PENDENTE" | "PAGO" | "CANCELADO" | "EXPIRADO" | "ESTORNADO";

export type DadosComprador = {
  nome_completo: string;
  email: string;
  telefone: string;
  cpf: string;
};

export type NovoPedido = DadosComprador & {
  tipo_pedido: "BAZAR" | "APADRINHAMENTO";
  evento_id: number;
  forma_retirada?: "RETIRADA_LOCAL";
  itens?: { item_id: number; quantidade: number }[];
  carrinho_token?: string;
  apadrinhamento_pedido_id?: number;
};

// O que o cliente vê (sem CPF, e-mail ou telefone).
export type PedidoPublico = {
  token: string;
  codigo: string;
  tipo_pedido: "BAZAR" | "APADRINHAMENTO";
  status_pagamento: StatusPagamento;
  valor_total: number;
  evento: { id: number; nome_evento: string };
  itens: { item_id: number; nome: string; quantidade: number; preco_unitario: number }[];
  apadrinhamento: { codigo: string; nome_pedido: string; produtos_solicitados: string[] } | null;
  pix: { codigo_pix: string; qr_code_base64: string; expira_em: string | null } | null;
  data_pagamento: string | null;
  retirada: { forma: string; local: string | null; instrucoes: string | null; retirado_em: string | null } | null;
  pode_simular_pagamento: boolean;
  criado_em: string;
};

export type EmailEnvio = {
  id: number;
  tipo: string;
  destinatario: string;
  assunto: string;
  status: "PENDENTE" | "ENVIADO" | "FALHOU";
  tentativas: number;
  ultimo_erro: string | null;
  enviado_em: string | null;
  criado_em: string;
};

// O que o admin vê (CPF mascarado).
export type PedidoAdmin = {
  id: number;
  codigo: string;
  token: string;
  tipo_pedido: "BAZAR" | "APADRINHAMENTO";
  evento_id: number;
  apadrinhamento_pedido_id: number | null;
  nome_completo: string;
  email: string;
  telefone: string;
  cpf_mascarado: string;
  local_retirada: string | null;
  valor_total: number;
  status_pagamento: StatusPagamento;
  gateway: "ASAAS" | "SIMULADO";
  gateway_cobranca_id: string | null;
  expira_em: string | null;
  data_pagamento: string | null;
  retirado_em: string | null;
  observacao_interna: string | null;
  itens: { id: number; item_id: number; nome_item_snapshot: string; quantidade: number; preco_unitario: number }[];
  criado_em: string;
  emails?: EmailEnvio[];
};
