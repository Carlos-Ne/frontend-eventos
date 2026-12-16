"use client";
// =================================================================
// TELA: Finalizar compra / Apadrinhar — "Seus dados" + "Retirada"
// Figma: "Finalizar compra (Etapa 2 de 2)".
// Origem do pedido (na URL):
//   ?origem=carrinho       -> itens MARCADOS do carrinho
//   ?item=ID               -> "Comprar agora" de um item
//   ?apadrinhamento=ID     -> apadrinhar um pedido escolar
// O valor mostrado aqui é só uma prévia: quem calcula é a API.
// =================================================================
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";
import { CabecalhoCliente, Conteudo, Rodape } from "@/components/layout/CabecalhoCliente";
import { Alerta, Carregando } from "@/components/ui/Avisos";
import { Botao } from "@/components/ui/Botao";
import { Campo } from "@/components/ui/Campos";
import { Cartao } from "@/components/ui/Cartao";
import { ROTAS } from "@/constants/rotas";
import { useCarregar } from "@/hooks/useCarregar";
import { useCarrinho } from "@/hooks/useCarrinho";
import { mascaraCpf, mascaraTelefone, reais } from "@/lib/formatar";
import { buscarApadrinhamento, buscarItem } from "@/services/eventos";
import { criarPedido } from "@/services/pedidos";
import { NovoPedido } from "@/types/pedido";

type Resumo = {
  linhas: [string, number][];
  total: number;
  evento_id: number;
  base: Omit<NovoPedido, "nome_completo" | "email" | "telefone" | "cpf">;
};

function Checkout() {
  const params = useSearchParams();
  const router = useRouter();
  const { carrinho, pronto, recarregar } = useCarrinho();
  const itemId = Number(params.get("item")) || null;
  const apId = Number(params.get("apadrinhamento")) || null;
  const doCarrinho = params.get("origem") === "carrinho";

  const [form, setForm] = useState({ nome_completo: "", email: "", telefone: "", cpf: "" });
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  // Monta o resumo conforme a origem.
  const {
    dados: resumo,
    erro: erroResumo,
    carregando,
  } = useCarregar<Resumo | null>(async () => {
    if (apId) {
      const ap = await buscarApadrinhamento(apId);
      return {
        linhas: [[`Apadrinhamento ${ap.codigo} · ${ap.nome_pedido}`, ap.valor]],
        total: ap.valor,
        evento_id: ap.evento_id,
        base: { tipo_pedido: "APADRINHAMENTO", evento_id: ap.evento_id, apadrinhamento_pedido_id: ap.id },
      };
    }
    if (itemId) {
      const item = await buscarItem(itemId);
      return {
        linhas: [[item.nome, item.preco]],
        total: item.preco,
        evento_id: item.evento_id,
        base: { tipo_pedido: "BAZAR", evento_id: item.evento_id, itens: [{ item_id: item.id, quantidade: 1 }] },
      };
    }
    if (doCarrinho && carrinho?.evento_id) {
      const marcados = carrinho.itens.filter((i) => i.selecionado);
      return {
        linhas: marcados.map((i) => [`${i.quantidade}× ${i.item.nome}`, i.item.preco * i.quantidade]),
        total: carrinho.total_selecionado,
        evento_id: carrinho.evento_id,
        base: { tipo_pedido: "BAZAR", evento_id: carrinho.evento_id, carrinho_token: carrinho.token },
      };
    }
    return null;
  }, [apId, itemId, doCarrinho, carrinho]);

  const mudar = (campo: keyof typeof form, valor: string) => setForm((f) => ({ ...f, [campo]: valor }));

  async function enviar(e: FormEvent) {
    e.preventDefault();
    if (!resumo) return;
    setErro(null);
    setEnviando(true);
    try {
      const pedido = await criarPedido({ ...resumo.base, ...form });
      if (doCarrinho) await recarregar();
      router.push(ROTAS.pedido(pedido.token));
    } catch (e) {
      setErro((e as Error).message);
      setEnviando(false);
    }
  }

  const ehApadrinhamento = resumo?.base.tipo_pedido === "APADRINHAMENTO";
  if (doCarrinho && !pronto) return <Carregando />;

  return (
    <>
      <CabecalhoCliente
        titulo={ehApadrinhamento ? "Apadrinhar" : "Finalizar compra"}
        voltar={doCarrinho ? { href: ROTAS.carrinho, texto: "Voltar ao carrinho" } : undefined}
        semCarrinho
      />
      <Conteudo>
        {carregando && <Carregando />}
        <Alerta tipo="erro">{erroResumo}</Alerta>
        {!carregando && !resumo && <Alerta tipo="aviso">Nada para finalizar. Escolha um item ou pedido escolar primeiro.</Alerta>}
        {resumo && (
          <form onSubmit={enviar} className="grid gap-6 md:grid-cols-[1fr_360px]">
            <Cartao className="flex flex-col gap-4">
              <h2 className="text-titulo-cartao">Seus dados</h2>
              <Campo
                rotulo="Nome completo"
                required
                minLength={5}
                value={form.nome_completo}
                onChange={(e) => mudar("nome_completo", e.target.value)}
                autoComplete="name"
              />
              <Campo
                rotulo="E-mail (receberá a confirmação)"
                type="email"
                required
                value={form.email}
                onChange={(e) => mudar("email", e.target.value)}
                autoComplete="email"
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Campo
                  rotulo="Telefone / WhatsApp"
                  required
                  value={form.telefone}
                  onChange={(e) => mudar("telefone", mascaraTelefone(e.target.value))}
                  inputMode="tel"
                  placeholder="(83) 98888-7777"
                />
                <Campo
                  rotulo="CPF"
                  required
                  value={form.cpf}
                  onChange={(e) => mudar("cpf", mascaraCpf(e.target.value))}
                  inputMode="numeric"
                  placeholder="000.000.000-00"
                  ajuda="Exigido para gerar o Pix."
                />
              </div>
              {!ehApadrinhamento && (
                <fieldset className="flex flex-col gap-2">
                  <legend className="mb-1 font-bold">Retirada dos itens</legend>
                  <label className="flex items-center gap-2 text-corpo-sm">
                    <input type="radio" checked readOnly className="accent-primaria" /> Retirar na Casa São Domingos Sávio
                  </label>
                  <label className="flex items-center gap-2 text-corpo-sm text-texto-secundario">
                    <input type="radio" disabled /> Preciso de transporte (em breve)
                  </label>
                  <p className="text-xs text-texto-secundario">
                    O endereço e o horário de retirada chegam no seu e-mail depois do pagamento.
                  </p>
                </fieldset>
              )}
              {ehApadrinhamento && (
                <Alerta tipo="info">Você paga o valor por Pix e a equipe da Casa compra e entrega o material à criança.</Alerta>
              )}
            </Cartao>
            <Cartao className="flex flex-col gap-3 self-start">
              <h2 className="text-titulo-cartao">Resumo</h2>
              {resumo.linhas.map(([texto, valor]) => (
                <div key={texto} className="flex justify-between gap-3 text-corpo-sm text-texto-secundario">
                  <span>{texto}</span>
                  <span>{reais(valor)}</span>
                </div>
              ))}
              <div className="flex justify-between border-t border-divisor pt-3 font-bold">
                <span>Total</span>
                <span>{reais(resumo.total)}</span>
              </div>
              <Alerta tipo="erro">{erro}</Alerta>
              <Botao type="submit" carregando={enviando}>
                Gerar Pix
              </Botao>
              <p className="text-xs text-texto-secundario">O Pix vale por 30 minutos. Os itens ficam reservados para você enquanto isso.</p>
            </Cartao>
          </form>
        )}
      </Conteudo>
      <Rodape />
    </>
  );
}

// useSearchParams precisa de um <Suspense> em volta (regra do Next).
export default function PaginaCheckout() {
  return (
    <Suspense fallback={<Carregando />}>
      <Checkout />
    </Suspense>
  );
}
