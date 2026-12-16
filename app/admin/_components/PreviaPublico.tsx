// "Prévia do público": como o card do evento vai aparecer para o cliente.
import { Moldura } from "@/components/ui/Imagem";
import { Cartao } from "@/components/ui/Cartao";
import { TIPOS_EVENTO } from "@/constants/opcoes";
import { data } from "@/lib/formatar";

type Props = { nome?: string; tipo?: string; inicio?: string; fim?: string; capa?: string | null; detalhe?: string };

export function PreviaPublico({ nome, tipo, inicio, fim, capa, detalhe }: Props) {
  return (
    <div className="flex flex-col gap-2">
      <h2 className="font-bold">Prévia do público</h2>
      <Cartao className="flex flex-col gap-2">
        <Moldura caminho={capa} alt="capa" className="aspect-[2/1]" />
        <p className="font-bold">{nome || "Nome do evento"}</p>
        <p className="text-xs text-texto-secundario">
          {inicio && fim ? `${data(inicio + "T12:00:00")} a ${data(fim + "T12:00:00")}` : "Período"} · {detalhe ?? "status"}
        </p>
        {tipo && <p className="text-xs text-secundaria">Tipo: {TIPOS_EVENTO[tipo]}</p>}
      </Cartao>
    </div>
  );
}
