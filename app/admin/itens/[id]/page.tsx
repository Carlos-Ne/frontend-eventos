"use client";
// TELA ADMIN: editar produto do bazar.
import { useParams, useRouter } from "next/navigation";
import { Alerta, Carregando } from "@/components/ui/Avisos";
import { ROTAS } from "@/constants/rotas";
import { useCarregar } from "@/hooks/useCarregar";
import { atualizarItem, buscarItemAdmin } from "@/services/admin";
import { FormItem } from "../../_components/FormItem";

export default function EditarItem() {
  const id = Number(useParams<{ id: string }>().id);
  const router = useRouter();
  const { dados: item, erro, carregando } = useCarregar(() => buscarItemAdmin(id), [id]);
  if (carregando) return <Carregando />;
  if (!item) return <Alerta tipo="erro">{erro}</Alerta>;
  const voltar = () => router.push(ROTAS.admin.editarEvento(item.evento_id, 3));
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-titulo-pagina">Editar produto</h1>
      <FormItem
        item={item}
        aoVoltar={voltar}
        aoSalvar={async (d) => {
          await atualizarItem(id, d);
          voltar();
        }}
      />
    </div>
  );
}
