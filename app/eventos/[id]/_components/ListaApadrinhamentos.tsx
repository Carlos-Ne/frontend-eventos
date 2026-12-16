"use client";
// Lista de pedidos escolares: abas "Disponíveis" e "Já apadrinhados" e
// busca por tag ou código. Figma: "Escolha um pedido para apadrinhar".
// LGPD: o card mostra só a obra da criança, tags, o pedido e o valor.
import { useState } from "react";
import { Alerta, Carregando, Vazio } from "@/components/ui/Avisos";
import { BotaoLink } from "@/components/ui/Botao";
import { Cartao } from "@/components/ui/Cartao";
import { Moldura } from "@/components/ui/Imagem";
import { Paginacao } from "@/components/ui/Paginacao";
import { ROTAS } from "@/constants/rotas";
import { useCarregar } from "@/hooks/useCarregar";
import { cn } from "@/lib/cn";
import { reais } from "@/lib/formatar";
import { listarApadrinhamentos } from "@/services/eventos";
import { Evento } from "@/types/evento";

export function ListaApadrinhamentos({ evento }: { evento: Evento }) {
  const [aba, setAba] = useState<"disponiveis" | "apadrinhados">("disponiveis");
  const [busca, setBusca] = useState("");
  const [buscaAplicada, setBuscaAplicada] = useState("");
  const [pagina, setPagina] = useState(1);
  const { dados, erro, carregando } = useCarregar(
    () => listarApadrinhamentos(evento.id, aba, buscaAplicada || undefined, pagina),
    [evento.id, aba, buscaAplicada, pagina],
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-titulo-pagina">Escolha um pedido para apadrinhar</h2>
          <p className="text-corpo-sm text-texto-secundario">
            Cada pedido tem o material escolar ou presente solicitado e o valor do apadrinhamento. Você paga via Pix e a Casa compra e
            entrega.
          </p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPagina(1);
            setBuscaAplicada(busca);
          }}
        >
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por tag ou código"
            className="rounded-input border-[1.5px] border-divisor bg-superficie px-3 py-2 text-corpo-sm"
          />
        </form>
      </div>

      <div className="flex gap-2">
        {(
          [
            ["disponiveis", `Disponíveis (${evento.resumo.apadrinhamentos_disponiveis})`],
            ["apadrinhados", `Já apadrinhados (${evento.resumo.apadrinhamentos_concluidos})`],
          ] as const
        ).map(([valor, texto]) => (
          <button
            key={valor}
            onClick={() => (setAba(valor), setPagina(1))}
            className={cn(
              "rounded-botao-sm px-5 py-2 text-corpo-sm font-bold cursor-pointer",
              aba === valor ? "bg-azul-institucional text-white" : "bg-superficie text-texto-secundario border border-divisor",
            )}
          >
            {texto}
          </button>
        ))}
      </div>

      <Alerta tipo="erro">{erro}</Alerta>
      {carregando && !dados && <Carregando />}
      {dados?.data.length === 0 && <Vazio>Nenhum pedido aqui.</Vazio>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {dados?.data.map((ap) => (
          <Cartao key={ap.id} className="flex flex-col gap-2 p-4">
            <Moldura caminho={ap.imagens[0]?.url_imagem} alt="obra feita pela criança" className="aspect-[4/3]" />
            <p className="text-corpo-sm text-secundaria">{ap.tags.map((t) => `#${t}`).join(" ")}</p>
            <h3 className="font-bold">{ap.nome_pedido}</h3>
            <p className="line-clamp-2 text-corpo-sm text-texto-secundario">{ap.produtos_solicitados.join(", ")}</p>
            <p className="text-lg font-extrabold text-primaria">{reais(ap.valor)}</p>
            <p className="text-xs text-texto-secundario">Código: {ap.codigo}</p>
            {ap.status === "DISPONIVEL" && evento.situacao === "ABERTO" ? (
              <BotaoLink href={ROTAS.apadrinhamento(ap.id)} className="mt-auto">
                Ver pedido
              </BotaoLink>
            ) : (
              <span className="mt-auto rounded-botao bg-fundo py-2.5 text-center text-corpo-sm font-bold text-texto-secundario">
                {ap.status === "DISPONIVEL" ? "Em breve" : "Já apadrinhado"}
              </span>
            )}
          </Cartao>
        ))}
      </div>
      {dados && <Paginacao pagina={pagina} totalPaginas={dados.meta.totalPages} aoMudar={setPagina} />}
    </div>
  );
}
