"use client";
// =================================================================
// TELA: anúncio do item (carrossel de fotos, Comprar agora / Adicionar)
// Figma: "Casaco infantil 8 anos".
// =================================================================
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { CabecalhoCliente, Conteudo, Rodape } from "@/components/layout/CabecalhoCliente";
import { Alerta, Carregando } from "@/components/ui/Avisos";
import { Botao } from "@/components/ui/Botao";
import { Cartao } from "@/components/ui/Cartao";
import { Carrossel } from "@/components/ui/Carrossel";
import { CATEGORIAS, QUALIDADES } from "@/constants/opcoes";
import { ROTAS } from "@/constants/rotas";
import { useCarregar } from "@/hooks/useCarregar";
import { useCarrinho } from "@/hooks/useCarrinho";
import { reais } from "@/lib/formatar";
import { buscarEvento, buscarItem } from "@/services/eventos";

export default function PaginaItem() {
  const id = Number(useParams<{ id: string }>().id);
  const router = useRouter();
  const { adicionar } = useCarrinho();
  const [mensagem, setMensagem] = useState<{ tipo: "sucesso" | "erro"; texto: string } | null>(null);

  const { dados, erro, carregando } = useCarregar(async () => {
    const item = await buscarItem(id);
    return { item, evento: await buscarEvento(item.evento_id) };
  }, [id]);
  const item = dados?.item;
  const disponivel = item?.status === "DISPONIVEL" && dados?.evento.situacao === "ABERTO";

  async function adicionarAoCarrinho() {
    try {
      await adicionar(id);
      setMensagem({ tipo: "sucesso", texto: "Item adicionado ao carrinho." });
    } catch (e) {
      setMensagem({ tipo: "erro", texto: (e as Error).message });
    }
  }

  return (
    <>
      <CabecalhoCliente titulo={dados?.evento.nome_evento ?? "Bazar"} />
      <Conteudo>
        {item && (
          <button
            onClick={() => router.push(ROTAS.evento(item.evento_id))}
            className="mb-4 text-corpo-sm text-secundaria hover:underline cursor-pointer"
          >
            ← Voltar ao bazar
          </button>
        )}
        {carregando && <Carregando />}
        <Alerta tipo="erro">{erro}</Alerta>
        {item && (
          <div className="grid gap-6 md:grid-cols-[1fr_340px]">
            <Cartao className="flex flex-col gap-4">
              <Carrossel imagens={item.imagens} alt={item.nome} />
              <div>
                <h2 className="font-bold">Descrição</h2>
                <p className="text-corpo-sm text-texto-secundario">{item.descricao ?? "Sem descrição."}</p>
              </div>
            </Cartao>
            <div className="flex flex-col gap-4">
              <Cartao className="flex flex-col gap-3">
                <span className="text-xs text-texto-secundario">{QUALIDADES[item.qualidade]}</span>
                <h2 className="text-titulo-cartao">{item.nome}</h2>
                <span className="text-kpi text-primaria">{reais(item.preco)}</span>
                <div className="text-corpo-sm text-texto-secundario">
                  <p>Categoria: {CATEGORIAS[item.categoria]}</p>
                  <p>Qualidade: {QUALIDADES[item.qualidade]}</p>
                  <p>{item.status === "DISPONIVEL" ? `${item.quantidade_disponivel} disponível(is)` : "Esgotado"}</p>
                </div>
                <Botao disabled={!disponivel} onClick={() => router.push(`${ROTAS.checkout}?item=${item.id}`)}>
                  Comprar agora
                </Botao>
                <Botao variante="contorno" disabled={!disponivel} onClick={adicionarAoCarrinho}>
                  Adicionar ao carrinho
                </Botao>
                {mensagem && <Alerta tipo={mensagem.tipo}>{mensagem.texto}</Alerta>}
              </Cartao>
              <Cartao>
                <h3 className="font-bold">Retirada</h3>
                <p className="text-corpo-sm text-texto-secundario">
                  Retire na Casa São Domingos Sávio. Enviamos o endereço e o horário por e-mail após o pagamento.
                </p>
              </Cartao>
            </div>
          </div>
        )}
      </Conteudo>
      <Rodape />
    </>
  );
}
