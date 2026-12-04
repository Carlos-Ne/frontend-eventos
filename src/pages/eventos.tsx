import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { CategoriaEvento, Evento } from "../types/evento";

const EVENTOS_MOCK: Evento[] = [
  {
    id: "1",
    titulo: "Bazar de Natal",
    status: "Ativo · 124 itens à venda",
    categoria: "Bazar",
  },
  {
    id: "2",
    titulo: "Apadrinhamento Volta às Aulas",
    status: "Ativo · 18 de 30 crianças apadrinhadas",
    categoria: "Apadrinhamento",
  },
  {
    id: "3",
    titulo: "Apadrinhamento de Natal",
    status: "Rascunho · não publicado",
    categoria: "Apadrinhamento",
  },
];

const FILTROS: CategoriaEvento[] = ["Todos", "Bazar", "Apadrinhamento"];

export default function Eventos() {
  const [filtroAtivo, setFiltroAtivo] = useState<CategoriaEvento>("Todos");

  const eventosFiltrados =
    filtroAtivo === "Todos"
      ? EVENTOS_MOCK
      : EVENTOS_MOCK.filter((item) => item.categoria === filtroAtivo);

  return (
    <section>
      <div className="page-container">
        <h1 className="page-header">
          Eventos para arrecadação
        </h1>

        <button
          type="button"
          className="cursor-pointer rounded-lg bg-[#6b9a23] px-7 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
        >
          + Novo evento
        </button>
      </div>

      <div className="filter-bar">
        {FILTROS.map((filtro) => {
          const ativo = filtroAtivo === filtro;
          return (
            <button
              key={filtro}
              type="button"
              onClick={() => setFiltroAtivo(filtro)}
              className={
                ativo
                  ? "cursor-pointer rounded-md bg-[#12355b] px-4 py-1.5 text-xs font-semibold text-white"
                  : "cursor-pointer rounded-md border border-slate-200 bg-white px-4 py-1.5 text-xs font-medium text-slate-600 hover:border-slate-300"
              }
            >
              {filtro}
            </button>
          );
        })}
      </div>

      <div className="cards-grid">
        {eventosFiltrados.map((evento) => (
          <article
            key={evento.id}
            className="event-card"
          >
            {evento.imagem ? (
              <img
                src={evento.imagem}
                alt={evento.titulo}
                className="h-36 w-full rounded-lg object-cover"
              />
            ) : (
              <div className="flex h-36 w-full items-center rounded-lg bg-slate-100 px-3 text-xs text-slate-500">
                imagem do evento
              </div>
            )}

            <h2 className="mt-5 text-base font-bold text-[#12355b]">
              {evento.titulo}
            </h2>
            <p className="mt-1.5 text-xs text-slate-600">{evento.status}</p>

            <div className="event-card-actions">
              <button
                type="button"
                className="flex-1 cursor-pointer rounded-lg bg-[#6b9a23] py-2 text-xs font-semibold text-white transition hover:opacity-90"
              >
                Abrir
              </button>
              <button
                type="button"
                className="flex-1 cursor-pointer rounded-lg border border-slate-200 bg-white py-2 text-xs font-semibold text-[#12355b] transition hover:bg-slate-50"
              >
                Editar
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}