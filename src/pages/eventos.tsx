import { useState } from "react";
import { Link } from "react-router-dom";
import EventoCard, { type Evento } from "../components/eventoCard";

// Evento Admin page 👇
const EVENTOS: Evento[] = [
  { id: 1, titulo: "Bazar de Natal", descricao: "Ativo · 124 itens à venda", tipo: "Bazar" },
  {
    id: 2,
    titulo: "Apadrinhamento Volta às Aulas",
    descricao: "Ativo · 18 de 30 crianças apadrinhadas",
    tipo: "Apadrinhamento",
  },
  { id: 3, titulo: "Apadrinhamento de Natal", descricao: "Rascunho · não publicado", tipo: "Apadrinhamento" },
];

const FILTROS = ["Todos", "Bazar", "Apadrinhamento"] as const;
type Filtro = (typeof FILTROS)[number];

export default function EventosPage() {
  const [filtro, setFiltro] = useState<Filtro>("Todos");

  const eventosFiltrados =
    filtro === "Todos" ? EVENTOS : EVENTOS.filter((evento) => evento.tipo === filtro);

  return (
    <main className="page-container">
      <header className="page-header">
        <h1 className="page-title">Eventos para arrecadação</h1>
        <Link to="/eventos/novo" className="btn btn-primary btn-novo">
          + Novo evento
        </Link>
      </header>

      <div className="filter-bar">
        {FILTROS.map((opcao) => {
          const ativo = filtro === opcao;
          return (
            <button
              key={opcao}
              type="button"
              onClick={() => setFiltro(opcao)}
              className={`filtro ${ativo ? "filtro-ativo" : "filtro-padrao"}`}
            >
              {opcao}
            </button>
          );
        })}
      </div>

      <section className="cards-grid">
        {eventosFiltrados.map((evento) => (
          <EventoCard key={evento.id} evento={evento} />
        ))}
      </section>
    </main>
  );
}