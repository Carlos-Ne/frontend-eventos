"use client";
// Etapa 3: tabela de produtos (bazar) ou de pedidos escolares (apadrinhamento),
// com busca, páginas, editar e remover. Figma: "Produtos do bazar" e
// "Pedidos de apadrinhamento".
import { useState } from "react";
import { Alerta, Badge, Carregando, corDaSituacao, Vazio } from "@/components/ui/Avisos";
import { Botao, BotaoLink } from "@/components/ui/Botao";
import { Cartao } from "@/components/ui/Cartao";
import { Moldura } from "@/components/ui/Imagem";
import { Paginacao } from "@/components/ui/Paginacao";
import { CATEGORIAS, QUALIDADES, STATUS_APADRINHAMENTO, STATUS_ITEM } from "@/constants/opcoes";
import { ROTAS } from "@/constants/rotas";
import { useCarregar } from "@/hooks/useCarregar";
import { reais } from "@/lib/formatar";
import { excluirApadrinhamento, excluirItem, listarApadrinhamentosAdmin, listarItensAdmin } from "@/services/admin";
import { Evento } from "@/types/evento";

export function EtapaConteudo({ evento, aoContinuar }: { evento: Evento; aoContinuar: () => void }) {
  const ehBazar = evento.tipo_evento === "BAZAR";
  const [pagina, setPagina] = useState(1);
  const [busca, setBusca] = useState("");
  const [buscaAplicada, setBuscaAplicada] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const editavel = ["RASCUNHO", "PUBLICADO"].includes(evento.status_evento);

  const itens = useCarregar(
    () => (ehBazar ? listarItensAdmin(evento.id, pagina, buscaAplicada || undefined) : Promise.resolve(null)),
    [evento.id, pagina, buscaAplicada, ehBazar],
  );
  const pedidos = useCarregar(
    () => (!ehBazar ? listarApadrinhamentosAdmin(evento.id, pagina, buscaAplicada || undefined) : Promise.resolve(null)),
    [evento.id, pagina, buscaAplicada, ehBazar],
  );
  const pagina_ = ehBazar ? itens.dados : pedidos.dados;
  const carregando = ehBazar ? itens.carregando : pedidos.carregando;

  async function remover(id: number, nome: string) {
    if (!confirm(`Remover "${nome}"?`)) return;
    setErro(null);
    try {
      if (ehBazar) {
        await excluirItem(id);
        await itens.recarregar();
      } else {
        await excluirApadrinhamento(id);
        await pedidos.recarregar();
      }
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  return (
    <Cartao className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-titulo-cartao">{ehBazar ? "Produtos do bazar" : "Pedidos de apadrinhamento"}</h2>
          <p className="text-corpo-sm text-texto-secundario">
            {pagina_?.meta.total ?? 0} {ehBazar ? "produtos cadastrados" : "pedidos cadastrados"}
            {!ehBazar && " · sem nome nem foto da criança (LGPD)"}
          </p>
        </div>
        <div className="flex gap-2">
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
              placeholder={ehBazar ? "Buscar produto" : "Buscar por código ou tag"}
              className="rounded-input border-[1.5px] border-divisor px-3 py-2 text-corpo-sm"
            />
          </form>
          {editavel && (
            <BotaoLink href={ehBazar ? ROTAS.admin.novoItem(evento.id) : ROTAS.admin.novoApadrinhamento(evento.id)}>
              {ehBazar ? "+ Novo produto" : "+ Novo pedido"}
            </BotaoLink>
          )}
        </div>
      </div>
      <Alerta tipo="erro">{erro || itens.erro || pedidos.erro}</Alerta>
      {carregando && !pagina_ && <Carregando />}
      {pagina_?.data.length === 0 && <Vazio>Nada cadastrado ainda.</Vazio>}

      <div className="overflow-x-auto">
        <table className="w-full text-left text-corpo-sm">
          <thead className="text-texto-secundario">
            <tr className="border-b border-divisor">
              <th className="py-2">Foto</th>
              <th>{ehBazar ? "Produto" : "Código / pedido"}</th>
              <th>{ehBazar ? "Categoria" : "Tags"}</th>
              <th>{ehBazar ? "Preço" : "Valor"}</th>
              {ehBazar && <th>Qtd.</th>}
              <th>Status</th>
              <th className="text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {ehBazar &&
              itens.dados?.data.map((i) => (
                <tr key={i.id} className="border-b border-divisor last:border-0">
                  <td className="py-2">
                    <Moldura caminho={i.imagens[0]?.url_imagem} alt="foto" className="size-12" />
                  </td>
                  <td>
                    <p className="font-bold">{i.nome}</p>
                    <p className="text-xs text-texto-secundario">{QUALIDADES[i.qualidade]}</p>
                  </td>
                  <td>{CATEGORIAS[i.categoria]}</td>
                  <td>{reais(i.preco)}</td>
                  <td>{i.quantidade_disponivel}</td>
                  <td>
                    <Badge cor={corDaSituacao(i.status)}>{STATUS_ITEM[i.status]}</Badge>
                  </td>
                  <td className="text-right whitespace-nowrap">
                    <BotaoLink href={ROTAS.admin.item(i.id)} variante="link">
                      Editar
                    </BotaoLink>{" "}
                    <button onClick={() => remover(i.id, i.nome)} className="text-perigo hover:underline cursor-pointer">
                      Remover
                    </button>
                  </td>
                </tr>
              ))}
            {!ehBazar &&
              pedidos.dados?.data.map((a) => (
                <tr key={a.id} className="border-b border-divisor last:border-0">
                  <td className="py-2">
                    <Moldura caminho={a.imagens[0]?.url_imagem} alt="obra" className="size-12" />
                  </td>
                  <td>
                    <p className="font-bold">{a.codigo}</p>
                    <p className="text-xs text-texto-secundario">{a.nome_pedido}</p>
                  </td>
                  <td className="text-xs text-secundaria">{a.tags.map((t) => `#${t}`).join(" ")}</td>
                  <td>{reais(a.valor)}</td>
                  <td>
                    <Badge cor={corDaSituacao(a.status)}>{STATUS_APADRINHAMENTO[a.status]}</Badge>
                  </td>
                  <td className="text-right whitespace-nowrap">
                    <BotaoLink href={ROTAS.admin.apadrinhamento(a.id)} variante="link">
                      Editar
                    </BotaoLink>{" "}
                    <button onClick={() => remover(a.id, a.codigo)} className="text-perigo hover:underline cursor-pointer">
                      Remover
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      {pagina_ && <Paginacao pagina={pagina} totalPaginas={pagina_.meta.totalPages} aoMudar={setPagina} />}
      <div className="flex justify-end">
        <Botao onClick={aoContinuar}>Continuar para publicar</Botao>
      </div>
    </Cartao>
  );
}
