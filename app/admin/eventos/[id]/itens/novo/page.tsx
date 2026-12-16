"use client";
// TELA ADMIN: novo produto do bazar.
import { useParams, useRouter } from "next/navigation";
import { ROTAS } from "@/constants/rotas";
import { criarItem } from "@/services/admin";
import { FormItem } from "../../../../_components/FormItem";

export default function NovoItem() {
  const eventoId = Number(useParams<{ id: string }>().id);
  const router = useRouter();
  const voltar = () => router.push(ROTAS.admin.editarEvento(eventoId, 3));
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-titulo-pagina">Novo produto do bazar</h1>
      <FormItem
        aoVoltar={voltar}
        aoSalvar={async (d) => {
          await criarItem(eventoId, d);
          voltar();
        }}
      />
    </div>
  );
}
