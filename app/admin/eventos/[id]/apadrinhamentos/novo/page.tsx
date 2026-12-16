"use client";
// TELA ADMIN: novo pedido escolar (o código AP-00N é gerado pela API).
import { useParams, useRouter } from "next/navigation";
import { ROTAS } from "@/constants/rotas";
import { criarApadrinhamento } from "@/services/admin";
import { FormApadrinhamento } from "../../../../_components/FormApadrinhamento";

export default function NovoApadrinhamento() {
  const eventoId = Number(useParams<{ id: string }>().id);
  const router = useRouter();
  const voltar = () => router.push(ROTAS.admin.editarEvento(eventoId, 3));
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-titulo-pagina">Novo pedido de apadrinhamento</h1>
      <FormApadrinhamento
        aoVoltar={voltar}
        aoSalvar={async (d) => {
          await criarApadrinhamento(eventoId, d);
          voltar();
        }}
      />
    </div>
  );
}
