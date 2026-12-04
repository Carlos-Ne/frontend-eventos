import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/ui/navbar";
import Eventos from "./pages/eventos";

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#f1f5f9] font-sans text-slate-700">
        <Navbar />
        <main className="mx-auto max-w-6xl px-6 py-8">
          <Routes>
            <Route path="/" element={<Navigate to="/eventos" replace />} />
            <Route path="/eventos" element={<Eventos />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}