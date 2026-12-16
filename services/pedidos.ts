// Pedidos do cliente: criar, acompanhar o Pix e (em teste) simular o pagamento.
import { NovoPedido, PedidoPublico } from "@/types/pedido";
import { requisicao } from "./api";

export const criarPedido = (dados: NovoPedido) =>
  requisicao<PedidoPublico>("/pedidos", { metodo: "POST", corpo: { forma_retirada: "RETIRADA_LOCAL", ...dados } });

export const buscarPedido = (token: string) => requisicao<PedidoPublico>(`/pedidos/${token}`);

export const verificarPagamento = (token: string) => requisicao<PedidoPublico>(`/pedidos/${token}/verificar-pagamento`, { metodo: "POST" });

export const simularPagamento = (token: string) => requisicao<PedidoPublico>(`/pedidos/${token}/simular-pagamento`, { metodo: "POST" });
