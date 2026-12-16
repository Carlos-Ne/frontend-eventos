"use client";
// Envio de fotos (admin): manda cada arquivo para POST /admin/imagens e
// guarda os ids na ordem do carrossel. Dá para remover e mudar a ordem.
import { useRef, useState } from "react";
import { enviarImagem } from "@/services/admin";
import { ImagemResumo } from "@/types/comum";
import { Moldura } from "./Imagem";

type Props = {
  imagens: ImagemResumo[];
  aoMudar: (imagens: ImagemResumo[]) => void;
  maximo: number;
  rotulo?: string;
};

export function EnvioDeImagens({ imagens, aoMudar, maximo, rotulo = "Adicionar imagens" }: Props) {
  const entrada = useRef<HTMLInputElement>(null);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function enviar(arquivos: FileList | null) {
    if (!arquivos?.length) return;
    setEnviando(true);
    setErro(null);
    const novas = [...imagens];
    try {
      for (const arquivo of Array.from(arquivos).slice(0, maximo - imagens.length)) {
        const img = await enviarImagem(arquivo);
        novas.push({ id: img.id, url_imagem: img.url_imagem, ordem: novas.length + 1 });
      }
      aoMudar(novas);
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setEnviando(false);
      if (entrada.current) entrada.current.value = "";
    }
  }

  function mover(i: number, passo: number) {
    const lista = [...imagens];
    const [img] = lista.splice(i, 1);
    lista.splice(i + passo, 0, img);
    aoMudar(lista);
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {imagens.map((img, i) => (
          <div key={img.id} className="flex flex-col gap-1">
            <Moldura caminho={img.url_imagem} alt={`Imagem ${i + 1}`} className="aspect-square" />
            <div className="flex justify-between text-xs">
              <button
                type="button"
                disabled={i === 0}
                onClick={() => mover(i, -1)}
                className="text-secundaria disabled:opacity-30 cursor-pointer"
              >
                ‹
              </button>
              <button type="button" onClick={() => aoMudar(imagens.filter((_, j) => j !== i))} className="text-perigo cursor-pointer">
                remover
              </button>
              <button
                type="button"
                disabled={i === imagens.length - 1}
                onClick={() => mover(i, 1)}
                className="text-secundaria disabled:opacity-30 cursor-pointer"
              >
                ›
              </button>
            </div>
          </div>
        ))}
      </div>
      {imagens.length < maximo && (
        <button
          type="button"
          onClick={() => entrada.current?.click()}
          className="rounded-input border-[1.5px] border-dashed border-divisor bg-fundo py-6 text-corpo-sm text-secundaria cursor-pointer"
        >
          {enviando ? "Enviando..." : `${rotulo} (JPG, PNG ou WEBP, até 5 MB)`}
        </button>
      )}
      <input ref={entrada} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => enviar(e.target.files)} />
      {erro && <p className="text-xs text-perigo">{erro}</p>}
    </div>
  );
}
