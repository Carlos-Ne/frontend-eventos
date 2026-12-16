"use client";
// =================================================================
// TELA: detalhe do pedido escolar. Figma: "Apadrinhamento · Pedido AP-01".
// LGPD: nenhum dado que identifique a criança é exibido.
// =================================================================
import { useParams } from "next/navigation";
import { CabecalhoCliente, Conteudo, Rodape } from "@/components/layout/CabecalhoCliente";
import { Alerta, Carregando } from "@/components/ui/Avisos";
import { BotaoLink } from "@/components/ui/Botao";
import { Cartao } from "@/components/ui/Cartao";
import { Carrossel } from "@/components/ui/Carrossel";
import { ROTAS } from "@/constants/rotas";
import { useCarregar } from "@/hooks/useCarregar";
import { reais } from "@/lib/formatar";
import { buscarApadrinhamento, buscarEvento } from "@/services/eventos";

export default function PaginaApadrinhamento() {
  const id = Number(useParams<{ id: string }>().id);
  const { dados, erro, carregando } = useCarregar(async () => {
    const ap = await buscarApadrinhamento(id);
    return { ap, evento: await buscarEvento(ap.evento_id) };
  }, [id]);
  const ap = dados?.ap;
  const podeApadrinhar = ap?.status === "DISPONIVEL" && dados?.evento.situacao === "ABERTO";

  return (
    <>
      <CabecalhoCliente
        titulo={ap ? `Apadrinhamento · Pedido ${ap.codigo}` : "Apadrinhamento"}
        semCarrinho
        direita={<span className="text-corpo-sm text-texto-secundario">{dados?.evento.nome_evento}</span>}
      />
      <Conteudo>
        {carregando && <Carregando />}
        <Alerta tipo="erro">{erro}</Alerta>
        {ap && (
          <>
            <BotaoLink href={ROTAS.evento(ap.evento_id)} variante="link" className="mb-4">
              ← Voltar aos pedidos
            </BotaoLink>
            <div className="grid gap-6 md:grid-cols-[1fr_360px]">
              <Cartao className="flex flex-col gap-4">
                <Carrossel imagens={ap.imagens} alt="obra feita pela criança (desenho ou brinquedo artesanal)" miniaturas={false} />
                <p className="text-corpo-sm text-secundaria">{ap.tags.map((t) => `#${t}`).join(" ")}</p>
                {ap.bilhete && (
                  <div className="rounded-input bg-fundo p-4">
                    <h3 className="font-bold">Bilhete do apadrinhado</h3>
                    <p className="text-corpo-sm text-texto-secundario">“{ap.bilhete}”</p>
                  </div>
                )}
              </Cartao>
              <Cartao className="flex flex-col gap-3 self-start">
                <span className="text-xs text-texto-secundario">
                  Código {ap.codigo} · {dados?.evento.nome_evento}
                </span>
                <h2 className="text-titulo-cartao">{ap.nome_pedido}</h2>
                <span className="text-xs text-texto-secundario">Valor do apadrinhamento</span>
                <span className="text-kpi text-primaria">{reais(ap.valor)}</span>
                <h3 className="font-bold">O que está incluso</h3>
                <ul className="list-disc pl-5 text-corpo-sm">
                  {ap.produtos_solicitados.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
                {podeApadrinhar ? (
                  <BotaoLink href={`${ROTAS.checkout}?apadrinhamento=${ap.id}`}>Apadrinhar</BotaoLink>
                ) : (
                  <Alerta tipo="info">Este pedido já foi escolhido. Obrigado por querer ajudar!</Alerta>
                )}
                <BotaoLink href={ROTAS.evento(ap.evento_id)} variante="contorno">
                  Voltar aos pedidos
                </BotaoLink>
                <p className="text-xs text-texto-secundario">
                  Você paga o valor por Pix e a Casa compra e entrega o material. Nenhum dado que identifique a criança é exibido (LGPD).
                </p>
              </Cartao>
            </div>
          </>
        )}
      </Conteudo>
      <Rodape />
    </>
  );
}
