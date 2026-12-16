"use client";
// =================================================================
// TELA: página do evento. Mostra a vitrine do bazar OU a lista de
// pedidos escolares, conforme o tipo do evento.
// =================================================================
import { useParams } from "next/navigation";
import { CabecalhoCliente, Conteudo, Rodape } from "@/components/layout/CabecalhoCliente";
import { Alerta, Carregando } from "@/components/ui/Avisos";
import { ROTAS } from "@/constants/rotas";
import { useCarregar } from "@/hooks/useCarregar";
import { buscarEvento } from "@/services/eventos";
import { ListaApadrinhamentos } from "./_components/ListaApadrinhamentos";
import { VitrineBazar } from "./_components/VitrineBazar";

export default function PaginaEvento() {
  const id = Number(useParams<{ id: string }>().id);
  const { dados: evento, erro, carregando } = useCarregar(() => buscarEvento(id), [id]);

  return (
    <>
      <CabecalhoCliente
        titulo={evento ? (evento.tipo_evento === "BAZAR" ? evento.nome_evento : `Apadrinhamento · ${evento.nome_evento}`) : "Evento"}
        voltar={{ href: ROTAS.inicio, texto: "Eventos" }}
        semCarrinho={evento?.tipo_evento === "APADRINHAMENTO"}
        direita={
          evento?.tipo_evento === "APADRINHAMENTO" ? (
            <span className="text-corpo-sm text-texto-secundario">
              {evento.resumo.apadrinhamentos_concluidos} de {evento.resumo.apadrinhamentos_total} pedidos já apadrinhados
            </span>
          ) : undefined
        }
      />
      <Conteudo>
        {carregando && <Carregando />}
        <Alerta tipo="erro">{erro}</Alerta>
        {evento && evento.situacao === "AGENDADO" && (
          <Alerta tipo="aviso" className="mb-4">
            Este evento ainda não começou: dá para ver, mas os pedidos abrem na data de início.
          </Alerta>
        )}
        {evento?.tipo_evento === "BAZAR" && <VitrineBazar evento={evento} />}
        {evento?.tipo_evento === "APADRINHAMENTO" && <ListaApadrinhamentos evento={evento} />}
      </Conteudo>
      <Rodape />
    </>
  );
}
