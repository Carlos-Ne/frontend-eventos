import { Link } from "react-router-dom";

export type TipoEvento = "Bazar" | "Apadrinhamento";

export type Evento = {
  id: number;
  titulo: string;
  descricao: string;
  tipo: TipoEvento;
  imagemUrl?: string;
};

type EventoCardProps = {
  evento: Evento;
};

export default function EventoCard({ evento }: EventoCardProps) {
  const destinoAbrir = evento.id === 1 ? `/bazar/${evento.id}` : `/eventos/${evento.id}`;

  return (
    <article className="event-card">
      <div className="event-card-media">
        {evento.imagemUrl ? (
          <img src={evento.imagemUrl} alt={evento.titulo} className="event-card-img" />
        ) : (
          <span>imagem do evento</span>
        )}
      </div>

      <h2 className="event-card-title">{evento.titulo}</h2>
      <p className="event-card-desc">{evento.descricao}</p>

      <div className="event-card-actions">
        <Link to={destinoAbrir} className="btn btn-primary flex-1">
          Abrir
        </Link>
        <Link to={`/eventos/${evento.id}/editar`} className="btn btn-outline flex-1">
          Editar
        </Link>
      </div>
    </article>
  );
}