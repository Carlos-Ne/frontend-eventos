import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/navbar";
import { CarrinhoProvider } from "./data/carrinhoProvider";
import Eventos from "./pages/eventos";
import EventoForm from "./pages/admin/bazar/EventoForm";
import EventosCliente from "./pages/eventosC";
import BazarVitrine from "./pages/bazar/bazarVitrine";
import Carrinho from "./pages/bazar/bazarCarrinho";
import Pagamento from "./pages/bazar/bazarPagamento";

export default function App() {
  return (
    <CarrinhoProvider>
      <div className="min-h-screen bg-[#f1f5f9] font-sans text-slate-700 antialiased">
        <Navbar />
        <Routes>
          <Route path="/" element={<Navigate to="/eventos" replace />} />
          <Route path="/admin/eventos" element={<Eventos />} />
          <Route path="/admin/eventos/novo" element={<EventoForm />} />
          <Route path="/admin/eventos/:id/editar" element={<EventoForm />} />
          <Route path="/eventos" element={<EventosCliente />} />
          <Route path="/bazar/:id" element={<BazarVitrine />} />
          <Route path="/bazar/:id/carrinho" element={<Carrinho />} />
          <Route path="/bazar/:id/carrinho/finalizarcompras" element={<Pagamento />} />
          <Route path="/bazar/:id" element={<BazarVitrine />} />
          <Route path="/bazar/:id/carrinho" element={<Carrinho />} />
        </Routes>
      </div>
    </CarrinhoProvider>
  );
}