// Mensagens de erro, aviso e sucesso; estados de carregando e vazio.
import { ReactNode } from "react";
import { cn } from "@/lib/cn";

const cores = {
  erro: "bg-coral-suave text-perigo",
  aviso: "bg-ambar-suave text-marrom-historico",
  sucesso: "bg-verde-suave text-primaria-hover",
  info: "bg-azul-suave text-azul-institucional",
};

export function Alerta({ tipo = "info", children, className }: { tipo?: keyof typeof cores; children: ReactNode; className?: string }) {
  if (!children) return null;
  return <div className={cn("rounded-input px-4 py-3 text-corpo-sm font-medium", cores[tipo], className)}>{children}</div>;
}

export function Carregando({ texto = "Carregando..." }: { texto?: string }) {
  return <p className="py-10 text-center text-corpo-sm text-texto-secundario animate-pulse">{texto}</p>;
}

export function Vazio({ children }: { children: ReactNode }) {
  return <p className="py-10 text-center text-corpo-sm text-texto-secundario">{children}</p>;
}

const coresBadge = {
  verde: "bg-verde-suave text-primaria-hover",
  azul: "bg-azul-suave text-secundaria",
  ambar: "bg-ambar-suave text-marrom-historico",
  coral: "bg-coral-suave text-perigo",
  cinza: "bg-fundo text-texto-secundario",
};

export function Badge({ cor = "cinza", children }: { cor?: keyof typeof coresBadge; children: ReactNode }) {
  return <span className={cn("inline-block rounded-full px-2.5 py-0.5 text-xs font-bold", coresBadge[cor])}>{children}</span>;
}

// Cor do badge para cada situação.
export function corDaSituacao(s: string): keyof typeof coresBadge {
  if (["ABERTO", "DISPONIVEL", "PAGO", "ENVIADO", "ENTREGUE"].includes(s)) return "verde";
  if (["AGENDADO", "PUBLICADO", "APADRINHADO"].includes(s)) return "azul";
  if (["RASCUNHO", "PENDENTE", "RESERVADO", "ESGOTADO"].includes(s)) return "ambar";
  if (["CANCELADO", "EXPIRADO", "FALHOU", "ESTORNADO"].includes(s)) return "coral";
  return "cinza";
}
