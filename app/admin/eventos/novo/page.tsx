"use client";
// =================================================================
// TELA ADMIN: Novo evento — etapas 1 (Tipo) e 2 (Dados).
// Ao salvar, o evento nasce RASCUNHO ("rascunho salvo") e seguimos
// para a etapa 3 (produtos ou pedidos).
// =================================================================
import { useRouter } from "next/navigation";
import { Etapas } from "@/components/ui/Etapas";
import { ROTAS } from "@/constants/rotas";
import { criarEvento } from "@/services/admin";
import { FormDadosEvento } from "../../_components/FormDadosEvento";

export default function NovoEvento() {
  const router = useRouter();
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-titulo-pagina">Eventos · Novo evento</h1>
        <span className="text-corpo-sm text-texto-secundario">Ao salvar, o evento fica como rascunho</span>
      </div>
      <Etapas etapas={["Tipo", "Dados", "Produtos ou pedidos", "Publicar"]} atual={1} />
      <FormDadosEvento
        textoBotao="Salvar e continuar"
        aoCancelar={() => router.push(ROTAS.admin.inicio)}
        aoSalvar={async (dados) => {
          const evento = await criarEvento(dados);
          router.push(ROTAS.admin.editarEvento(evento.id, 3));
        }}
      />
    </div>
  );
}
