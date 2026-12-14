import { NavLink } from "react-router-dom";

const links = [{ 
  to: "/alunos", label: "Alunos" },
  { to: "/eventos", label: "Eventos" },
];

export default function Navbar() {
  return (
    <header className="grid h-16 grid-cols-[auto_1fr_auto] items-center gap-4 bg-white px-6 shadow-xs md:grid-cols-[1fr_auto_1fr] md:px-8">
      <div className="flex items-center gap-3">
        <div className="h-8 w-8 shrink-0 rounded-full bg-[#6b9a23]" />
        <span className="text-sm font-bold text-[#12355b]">
          Casa São Domingos Sávio
        </span>
      </div>

      <nav
        aria-label="Navegação principal"
        className="flex items-center justify-center gap-5 text-sm"
      >
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            className={({ isActive }) =>
              isActive
                ? "font-bold text-[#12355b] outline-none"
                : "text-slate-400 outline-none transition-colors hover:text-[#12355b]"
            }
          >
            {l.label}
          </NavLink>
        ))}
      </nav>

      <div className="hidden md:block" />
    </header>
  );
}