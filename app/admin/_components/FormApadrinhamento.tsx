"use client";
// Formulário do pedido escolar (novo ou edição).
// LGPD: NÃO há campo para nome, foto, idade ou escola da criança.
// A foto é da OBRA feita pela criança (desenho, brinquedo artesanal).
// O "código interno" liga ao cadastro do aluno no sistema principal e
// nunca aparece para o público.
import { FormEvent, useState } from "react";
import { Alerta } from "@/components/ui/Avisos";
import { Botao } from "@/components/ui/Botao";
import { AreaTexto, Campo } from "@/components/ui/Campos";
import { Cartao } from "@/components/ui/Cartao";
import { EnvioDeImagens } from "@/components/ui/EnvioDeImagens";
import { Moldura } from "@/components/ui/Imagem";
import { centavosParaTexto, paraCentavos } from "@/lib/formatar";
import { Apadrinhamento, DadosApadrinhamento } from "@/types/apadrinhamento";
import { ImagemResumo } from "@/types/comum";

type Props = {
  pedido?: Apadrinhamento;
  aoSalvar: (d: DadosApadrinhamento) => Promise<void>;
  aoVoltar: () => void;
  somenteLeitura?: boolean; // depois que um padrinho escolheu, nada muda
};

export function FormApadrinhamento({ pedido, aoSalvar, aoVoltar, somenteLeitura = false }: Props) {
  const [nome, setNome] = useState(pedido?.nome_pedido ?? "");
  const [produtos, setProdutos] = useState((pedido?.produtos_solicitados ?? []).join("\n"));
  const [valor, setValor] = useState(pedido ? centavosParaTexto(pedido.valor) : "");
  const [bilhete, setBilhete] = useState(pedido?.bilhete ?? "");
  const [tags, setTags] = useState((pedido?.tags ?? []).join(", "));
  const [codigoCore, setCodigoCore] = useState(pedido?.codigo_crianca_core ?? "");
  const [imagens, setImagens] = useState<ImagemResumo[]>(pedido?.imagens ?? []);
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    const centavos = paraCentavos(valor);
    if (!centavos) return setErro("Informe o valor do apadrinhamento (ex.: 120,00).");
    setSalvando(true);
    try {
      await aoSalvar({
        nome_pedido: nome,
        produtos_solicitados: produtos
          .split("\n")
          .map((p) => p.trim())
          .filter(Boolean),
        valor: centavos,
        bilhete: bilhete || null,
        tags: tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        imagem_ids: imagens.map((i) => i.id),
        codigo_crianca_core: codigoCore || null,
      });
    } catch (e) {
      setErro((e as Error).message);
      setSalvando(false);
    }
  }

  return (
    <form onSubmit={enviar} className="grid gap-6 md:grid-cols-[1fr_340px]">
      <Cartao className="flex flex-col gap-4">
        <fieldset disabled={somenteLeitura} className="contents">
          <Alerta tipo="info">
            LGPD: não cadastre nome, foto, idade ou escola da criança. Use só a obra feita por ela, o pedido e o bilhete.
          </Alerta>
          {pedido && (
            <p className="text-corpo-sm text-texto-secundario">
              Código público: <b>{pedido.codigo}</b>
            </p>
          )}
          <Campo
            rotulo="Título do pedido"
            required
            minLength={3}
            maxLength={120}
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Kit escolar do 3º ano"
          />
          <AreaTexto
            rotulo="O que está incluso (um por linha)"
            required
            value={produtos}
            onChange={(e) => setProdutos(e.target.value)}
            placeholder={"Mochila\nEstojo completo\n10 cadernos"}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo
              rotulo="Valor do apadrinhamento (R$)"
              required
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              inputMode="decimal"
              placeholder="120,00"
              ajuda="O padrinho paga; a Casa compra o material."
            />
            <Campo
              rotulo="Tags (separadas por vírgula)"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="material escolar, 3º ano"
            />
          </div>
          <AreaTexto
            rotulo="Bilhete do apadrinhado"
            rows={3}
            value={bilhete}
            onChange={(e) => setBilhete(e.target.value)}
            maxLength={500}
          />
          <Campo
            rotulo="Código interno do aluno (opcional)"
            value={codigoCore}
            onChange={(e) => setCodigoCore(e.target.value)}
            ajuda="Só a equipe vê. Liga ao cadastro do aluno no sistema principal."
          />
        </fieldset>
      </Cartao>
      <Cartao className="flex flex-col gap-3 self-start">
        <h2 className="font-bold">Obras da criança (até 5)</h2>
        <p className="text-xs text-texto-secundario">Desenho ou brinquedo feito pela criança. Nunca foto dela.</p>
        {somenteLeitura ? (
          <div className="grid grid-cols-2 gap-2">
            {imagens.map((img) => (
              <Moldura key={img.id} caminho={img.url_imagem} alt="obra" className="aspect-square" />
            ))}
          </div>
        ) : (
          <EnvioDeImagens imagens={imagens} aoMudar={setImagens} maximo={5} />
        )}
        <Alerta tipo="erro">{erro}</Alerta>
        {!somenteLeitura && (
          <Botao type="submit" carregando={salvando}>
            {pedido ? "Salvar alterações" : "Cadastrar pedido"}
          </Botao>
        )}
        <Botao type="button" variante="contorno" onClick={aoVoltar}>
          Voltar
        </Botao>
      </Cartao>
    </form>
  );
}
