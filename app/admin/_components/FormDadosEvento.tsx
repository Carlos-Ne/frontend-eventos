"use client";
// Formulário dos dados do evento (etapas 1 e 2 do Figma).
// Usado ao criar (POST) e ao editar (PATCH).
import { FormEvent, useState } from "react";
import { Alerta } from "@/components/ui/Avisos";
import { Botao } from "@/components/ui/Botao";
import { AreaTexto, Campo } from "@/components/ui/Campos";
import { Cartao } from "@/components/ui/Cartao";
import { EnvioDeImagens } from "@/components/ui/EnvioDeImagens";
import { TIPOS_EVENTO } from "@/constants/opcoes";
import { paraInputData } from "@/lib/formatar";
import { DadosEvento, Evento, TipoEvento } from "@/types/evento";
import { ImagemResumo } from "@/types/comum";
import { PreviaPublico } from "./PreviaPublico";

type Props = {
  evento?: Evento; // sem evento = criação
  aoSalvar: (dados: DadosEvento) => Promise<void>;
  textoBotao: string;
  aoCancelar?: () => void;
};

export function FormDadosEvento({ evento, aoSalvar, textoBotao, aoCancelar }: Props) {
  const [tipo, setTipo] = useState<TipoEvento | "">(evento?.tipo_evento ?? "");
  const [nome, setNome] = useState(evento?.nome_evento ?? "");
  const [inicio, setInicio] = useState(paraInputData(evento?.data_inicio));
  const [fim, setFim] = useState(paraInputData(evento?.data_fim));
  const [descricao, setDescricao] = useState(evento?.descricao ?? "");
  const [local, setLocal] = useState(evento?.local_retirada ?? "");
  const [instrucoes, setInstrucoes] = useState(evento?.instrucoes_retirada ?? "");
  const [capa, setCapa] = useState<ImagemResumo[]>(evento?.imagem_capa ? [evento.imagem_capa] : []);
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    if (!tipo) return setErro("Escolha o tipo do evento.");
    setErro(null);
    setSalvando(true);
    try {
      await aoSalvar({
        ...(evento ? {} : { tipo_evento: tipo }),
        nome_evento: nome,
        data_inicio: inicio,
        data_fim: fim,
        descricao: descricao || null,
        imagem_capa_id: capa[0]?.id ?? null,
        local_retirada: tipo === "BAZAR" ? local || null : null,
        instrucoes_retirada: tipo === "BAZAR" ? instrucoes || null : null,
      });
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <form onSubmit={enviar} className="grid gap-6 md:grid-cols-[1fr_320px]">
      <Cartao className="flex flex-col gap-4">
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 font-bold">Tipo de evento</legend>
          {Object.entries(TIPOS_EVENTO).map(([valor, texto]) => (
            <label key={valor} className="flex items-center gap-2 text-corpo-sm">
              <input
                type="radio"
                name="tipo"
                disabled={!!evento}
                checked={tipo === valor}
                onChange={() => setTipo(valor as TipoEvento)}
                className="accent-primaria"
              />
              {texto} {valor === "BAZAR" ? "(vender itens com Pix)" : "(doador escolhe uma criança)"}
            </label>
          ))}
          {evento && <span className="text-xs text-texto-secundario">O tipo não muda depois de criado.</span>}
        </fieldset>
        <Campo
          rotulo="Nome do evento"
          required
          minLength={3}
          maxLength={120}
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          placeholder="Ex.: Bazar de Natal 2026"
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo rotulo="Data de início" type="date" required value={inicio} onChange={(e) => setInicio(e.target.value)} />
          <Campo rotulo="Data de término" type="date" required value={fim} onChange={(e) => setFim(e.target.value)} />
        </div>
        <AreaTexto
          rotulo="Descrição"
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
          placeholder="Texto que aparece para o público"
          maxLength={2000}
        />
        {tipo === "BAZAR" && (
          <>
            <Campo
              rotulo="Local de retirada"
              value={local}
              onChange={(e) => setLocal(e.target.value)}
              placeholder="Casa São Domingos Sávio — Rua..., Campina Grande/PB"
              ajuda="Vai no e-mail de confirmação. Obrigatório para publicar."
            />
            <AreaTexto
              rotulo="Dias, horários e o que levar"
              rows={2}
              value={instrucoes}
              onChange={(e) => setInstrucoes(e.target.value)}
              placeholder="Seg a sex, 8h às 17h. Leve o código do pedido e um documento."
              maxLength={500}
            />
          </>
        )}
        <div className="flex flex-col gap-1.5">
          <span className="text-corpo-sm font-medium">Imagem de capa</span>
          <EnvioDeImagens imagens={capa} aoMudar={setCapa} maximo={1} rotulo="Arraste uma imagem ou clique para enviar" />
        </div>
      </Cartao>
      <div className="flex flex-col gap-4">
        <PreviaPublico
          nome={nome}
          tipo={tipo || undefined}
          inicio={inicio}
          fim={fim}
          capa={capa[0]?.url_imagem}
          detalhe={evento ? undefined : "rascunho"}
        />
        <p className="text-xs text-texto-secundario">
          Ao publicar, o evento aparece na página inicial e fica disponível para compra ou apadrinhamento.
        </p>
        <Alerta tipo="erro">{erro}</Alerta>
        <Botao type="submit" carregando={salvando}>
          {textoBotao}
        </Botao>
        {aoCancelar && (
          <Botao type="button" variante="contorno" onClick={aoCancelar}>
            Cancelar
          </Botao>
        )}
      </div>
    </form>
  );
}
