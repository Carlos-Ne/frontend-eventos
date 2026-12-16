"use client";
// =================================================================
// TELA: Eventos abertos (início do cliente)
// Figma: "Cliente | Bazar" -> primeira tela.
// =================================================================
import { CabecalhoCliente, Conteudo, Rodape } from "@/components/layout/CabecalhoCliente";
import { Alerta, Carregando, Vazio } from "@/components/ui/Avisos";
import { BotaoLink } from "@/components/ui/Botao";
import { Cartao } from "@/components/ui/Cartao";
import { Moldura } from "@/components/ui/Imagem";
import { ROTAS } from "@/constants/rotas";
import { TIPOS_EVENTO } from "@/constants/opcoes";
import { useCarregar } from "@/hooks/useCarregar";
import { data } from "@/lib/formatar";
import { listarEventosAbertos } from "@/services/eventos";

export default function PaginaInicial() {
  const { dados: eventos, erro, carregando } = useCarregar(() => listarEventosAbertos(), []);

  return (
    <>
      <CabecalhoCliente
        titulo="Casa São Domingos Sávio · Eventos"
        direita={<span className="hidden text-corpo-sm text-texto-secundario sm:inline">Ajude comprando ou apadrinhando</span>}
      />
      <Conteudo>
        <h2 className="text-titulo-pagina">Eventos abertos</h2>
        <p className="mb-6 text-corpo-sm text-texto-secundario">Escolha um evento para ajudar a Casa São Domingos Sávio.</p>

        {carregando && <Carregando />}
        <Alerta tipo="erro">{erro}</Alerta>
        {eventos?.length === 0 && <Vazio>Nenhum evento aberto no momento. Volte em breve!</Vazio>}

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {eventos?.map((e) => (
            <Cartao key={e.id} className="flex flex-col gap-3">
              <Moldura caminho={e.imagem_capa?.url_imagem} alt="imagem do evento" className="aspect-[2/1]" />
              <span className="text-xs font-medium text-secundaria">{TIPOS_EVENTO[e.tipo_evento]}</span>
              <h3 className="text-titulo-cartao">{e.nome_evento}</h3>
              <p className="line-clamp-2 text-corpo-sm text-texto-secundario">{e.descricao}</p>
              <p className="text-corpo-sm font-medium">
                {e.tipo_evento === "BAZAR"
                  ? `${e.resumo.itens_disponiveis} itens disponíveis`
                  : `${e.resumo.apadrinhamentos_disponiveis} pedidos aguardando`}
                {e.situacao === "AGENDADO" && <span className="text-texto-secundario"> · começa em {data(e.data_inicio)}</span>}
              </p>
              <BotaoLink href={ROTAS.evento(e.id)} className="mt-auto">
                Ver evento
              </BotaoLink>
            </Cartao>
          ))}
        </div>
      </Conteudo>
      <Rodape />
    </>
  );
}
