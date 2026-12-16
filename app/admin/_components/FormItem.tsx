"use client";
// Formulário do produto do bazar (novo ou edição).
// Preço digitado em reais ("49,90") e enviado em centavos (4990).
import { FormEvent, useState } from "react";
import { Alerta } from "@/components/ui/Avisos";
import { Botao } from "@/components/ui/Botao";
import { AreaTexto, Campo, Selecao } from "@/components/ui/Campos";
import { Cartao } from "@/components/ui/Cartao";
import { EnvioDeImagens } from "@/components/ui/EnvioDeImagens";
import { CATEGORIAS, QUALIDADES } from "@/constants/opcoes";
import { centavosParaTexto, paraCentavos } from "@/lib/formatar";
import { BazarItem, DadosBazarItem } from "@/types/bazar-item";
import { ImagemResumo } from "@/types/comum";

type Props = { item?: BazarItem; aoSalvar: (d: DadosBazarItem) => Promise<void>; aoVoltar: () => void };

export function FormItem({ item, aoSalvar, aoVoltar }: Props) {
  const [nome, setNome] = useState(item?.nome ?? "");
  const [descricao, setDescricao] = useState(item?.descricao ?? "");
  const [preco, setPreco] = useState(item ? centavosParaTexto(item.preco) : "");
  const [categoria, setCategoria] = useState(item?.categoria ?? "ROUPA_INFANTIL");
  const [qualidade, setQualidade] = useState(item?.qualidade ?? "BOM_ESTADO");
  const [quantidade, setQuantidade] = useState(String(item?.quantidade_disponivel ?? 1));
  const [ativo, setAtivo] = useState(item?.status !== "INATIVO");
  const [imagens, setImagens] = useState<ImagemResumo[]>(item?.imagens ?? []);
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    const centavos = paraCentavos(preco);
    if (!centavos) return setErro("Informe um preço maior que zero (ex.: 49,90).");
    setSalvando(true);
    try {
      await aoSalvar({
        nome,
        descricao: descricao || null,
        preco: centavos,
        categoria,
        qualidade,
        quantidade_disponivel: Number(quantidade),
        imagem_ids: imagens.map((i) => i.id),
        ...(item ? { status: ativo ? "DISPONIVEL" : "INATIVO" } : {}),
      });
    } catch (e) {
      setErro((e as Error).message);
      setSalvando(false);
    }
  }

  return (
    <form onSubmit={enviar} className="grid gap-6 md:grid-cols-[1fr_340px]">
      <Cartao className="flex flex-col gap-4">
        <Campo
          rotulo="Nome do produto"
          required
          minLength={2}
          maxLength={120}
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          placeholder="Casaco infantil 8 anos"
        />
        <AreaTexto rotulo="Descrição" value={descricao} onChange={(e) => setDescricao(e.target.value)} maxLength={1000} />
        <div className="grid gap-4 sm:grid-cols-3">
          <Campo
            rotulo="Preço (R$)"
            required
            value={preco}
            onChange={(e) => setPreco(e.target.value)}
            inputMode="decimal"
            placeholder="49,90"
          />
          <Campo
            rotulo="Quantidade"
            type="number"
            min={0}
            required
            value={quantidade}
            onChange={(e) => setQuantidade(e.target.value)}
            ajuda="0 = esgotado"
          />
          <Selecao rotulo="Qualidade" value={qualidade} onChange={(e) => setQualidade(e.target.value)} opcoes={QUALIDADES} />
        </div>
        <Selecao rotulo="Categoria" value={categoria} onChange={(e) => setCategoria(e.target.value)} opcoes={CATEGORIAS} />
        {item && (
          <label className="flex items-center gap-2 text-corpo-sm">
            <input type="checkbox" checked={ativo} onChange={(e) => setAtivo(e.target.checked)} className="accent-primaria" />
            Mostrar na vitrine (desmarque para esconder sem apagar)
          </label>
        )}
      </Cartao>
      <Cartao className="flex flex-col gap-3 self-start">
        <h2 className="font-bold">Fotos (até 5)</h2>
        <p className="text-xs text-texto-secundario">A primeira foto é a capa do anúncio. JPG, PNG ou WebP até 5 MB.</p>
        <EnvioDeImagens imagens={imagens} aoMudar={setImagens} maximo={5} />
        <Alerta tipo="erro">{erro}</Alerta>
        <Botao type="submit" carregando={salvando}>
          {item ? "Salvar alterações" : "Cadastrar produto"}
        </Botao>
        <Botao type="button" variante="contorno" onClick={aoVoltar}>
          Voltar
        </Botao>
      </Cartao>
    </form>
  );
}
