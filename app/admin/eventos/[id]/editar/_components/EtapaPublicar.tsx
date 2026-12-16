"use client";
// Etapa 4: "Revisão do evento" — checklist do que falta e botão Publicar.
// Quem decide se pode publicar é a API (GET /admin/eventos/:id/revisao).
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Alerta, Carregando } from "@/components/ui/Avisos";
import { Botao } from "@/components/ui/Botao";
import { Cartao } from "@/components/ui/Cartao";
import { ROTAS } from "@/constants/rotas";
import { useCarregar } from "@/hooks/useCarregar";
import { data, paraInputData } from "@/lib/formatar";
import { mudarSituacaoEvento, revisarEvento } from "@/services/admin";
import { Evento } from "@/types/evento";
import { PreviaPublico } from "../../../../_components/PreviaPublico";

export function EtapaPublicar({ evento, aoMudar }: { evento: Evento; aoMudar: () => Promise<void> }) {
  const router = useRouter();
  const { dados: revisao, erro, carregando } = useCarregar(() => revisarEvento(evento.id), [evento.id, evento.status_evento]);
  const [erroAcao, setErroAcao] = useState<string | null>(null);
  const [publicando, setPublicando] = useState(false);

  async function publicar() {
    setErroAcao(null);
    setPublicando(true);
    try {
      await mudarSituacaoEvento(evento.id, "publicar");
      await aoMudar();
      router.push(ROTAS.admin.evento(evento.id));
    } catch (e) {
      setErroAcao((e as Error).message);
    } finally {
      setPublicando(false);
    }
  }

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_320px]">
      <Cartao className="flex flex-col gap-4">
        <h2 className="text-titulo-cartao">Revisão do evento</h2>
        <p className="text-corpo-sm text-texto-secundario">
          {evento.nome_evento} · {data(evento.data_inicio)} a {data(evento.data_fim)}
        </p>
        {carregando && <Carregando />}
        <Alerta tipo="erro">{erro}</Alerta>
        <ul className="flex flex-col gap-2">
          {revisao?.checklist.map((c) => (
            <li key={c.texto} className="flex items-center gap-3 text-corpo-sm">
              <span className={c.ok ? "text-primaria" : c.obrigatorio ? "text-perigo" : "text-texto-secundario"}>
                {c.ok ? "✔" : c.obrigatorio ? "✖" : "○"}
              </span>
              {c.texto}
            </li>
          ))}
        </ul>
        {evento.status_evento !== "RASCUNHO" && <Alerta tipo="info">Este evento já foi publicado.</Alerta>}
      </Cartao>
      <div className="flex flex-col gap-4">
        <PreviaPublico
          nome={evento.nome_evento}
          tipo={evento.tipo_evento}
          inicio={paraInputData(evento.data_inicio)}
          fim={paraInputData(evento.data_fim)}
          capa={evento.imagem_capa?.url_imagem}
          detalhe="pronto para publicar"
        />
        <Alerta tipo="erro">{erroAcao}</Alerta>
        {evento.status_evento === "RASCUNHO" && (
          <>
            <Botao onClick={publicar} carregando={publicando} disabled={!revisao?.pode_publicar}>
              Publicar evento
            </Botao>
            <Botao variante="contorno" onClick={() => router.push(ROTAS.admin.inicio)}>
              Salvar como rascunho
            </Botao>
          </>
        )}
      </div>
    </div>
  );
}
