import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { useCarrinho } from "../../data/carrinhoContext";
import { formatarPreco } from "../../data/produto";

type Retirada = "casa" | "transporte" | "";
type Status = "aguardando" | "pago";

// código fake só para a atividade; o real vem do backend/banco
const CODIGO_PIX =
  "00020126580014br.gov.bcb.pix0136casa-sds-exemplo5204000053039865802BR5920Casa Sao Domingos6009SAO PAULO62070503***6304ABCD";

function formatarTempo(segundos: number) {
  const m = String(Math.floor(segundos / 60)).padStart(2, "0");
  const s = String(segundos % 60).padStart(2, "0");
  return `${m}:${s}`;
}

export default function Pagamento() {
  const { id } = useParams();
  const eventoId = id ?? "1";
  const navigate = useNavigate();
  const { selecionados, total, finalizarCompra } = useCarrinho();

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [retirada, setRetirada] = useState<Retirada>("");
  const [endereco, setEndereco] = useState("");

  const [segundos, setSegundos] = useState(30 * 60);
  const [copiado, setCopiado] = useState(false);
  const [erroCopia, setErroCopia] = useState(false);
  const [status, setStatus] = useState<Status>("aguardando");

  useEffect(() => {
    const timer = setInterval(() => {
      setSegundos((s) => Math.max(s - 1, 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  if (selecionados.length === 0 && status !== "pago") {
    return <Navigate to={`/eventos/${eventoId}/carrinho`} replace />;
  }

  const formularioValido =
    nome.trim() !== "" &&
    email.trim() !== "" &&
    telefone.trim() !== "" &&
    retirada !== "" &&
    (retirada !== "transporte" || endereco.trim() !== "");

  async function copiarPix() {
    try {
      await navigator.clipboard.writeText(CODIGO_PIX);
      setCopiado(true);
      setErroCopia(false);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      setErroCopia(true);
    }
  }

  function verificarPagamento() {
    setStatus("pago");
  }

  function concluir() {
    finalizarCompra();
    navigate(`/eventos/${eventoId}`);
  }

  return (
    <>
      <header className="topbar">
        <Link to={`/eventos/${eventoId}/carrinho`} className="topbar-back">
          ← Voltar ao carrinho
        </Link>
        <h1 className="topbar-title">Finalizar compra</h1>
        <span className="topbar-step">Etapa 2 de 2</span>
      </header>

      <div className="checkout-layout">
        <section>
          <h2 className="checkout-title">Seus dados</h2>

          <div className="field">
            <label className="field-label" htmlFor="nome">
              Nome completo
            </label>
            <input
              id="nome"
              className="field-input"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="email">
              E-mail (receberá a confirmação)
            </label>
            <input
              id="email"
              type="email"
              className="field-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="telefone">
              Telefone / WhatsApp
            </label>
            <input
              id="telefone"
              type="tel"
              className="field-input"
              value={telefone}
              onChange={(e) => setTelefone(e.target.value)}
            />
          </div>

          <h3 className="checkout-subtitle">Retirada dos itens</h3>

          <label className="option">
            <input
              type="radio"
              name="retirada"
              checked={retirada === "casa"}
              onChange={() => setRetirada("casa")}
            />
            <span>Retirar na Casa São Domingos Sávio</span>
          </label>

          <label className="option">
            <input
              type="radio"
              name="retirada"
              checked={retirada === "transporte"}
              onChange={() => setRetirada("transporte")}
            />
            <span>Preciso de transporte (informar endereço)</span>
          </label>

          {retirada === "transporte" && (
            <div className="field">
              <label className="field-label" htmlFor="endereco">
                Endereço para entrega
              </label>
              <input
                id="endereco"
                className="field-input"
                value={endereco}
                onChange={(e) => setEndereco(e.target.value)}
              />
            </div>
          )}
        </section>

        <aside className="checkout-resumo">
          <h2 className="checkout-resumo-title">Resumo</h2>

          {selecionados.map(({ produto }) => (
            <div key={produto.id} className="checkout-line">
              <span>{produto.nome}</span>
              <span>{formatarPreco(produto.preco)}</span>
            </div>
          ))}

          <div className="checkout-total">
            <span>Total</span>
            <span>{formatarPreco(total)}</span>
          </div>

          <div className="pix-qr">QR Code Pix dinâmico</div>

          <p className="pix-info">
            {erroCopia
              ? "Não foi possível copiar. Copie manualmente o código Pix."
              : `Código Pix copia e cola · Expira em ${formatarTempo(segundos)}`}
          </p>

          <button
            type="button"
            className="btn btn-outline btn-block py-3"
            onClick={copiarPix}
          >
            {copiado ? "Código copiado!" : "Copiar código Pix"}
          </button>

          {status === "aguardando" ? (
            <button
              type="button"
              className="btn btn-primary btn-block mt-3 py-3"
              disabled={!formularioValido || segundos === 0}
              onClick={verificarPagamento}
            >
              Já paguei, verificar
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary btn-block mt-3 py-3"
              onClick={concluir}
            >
              Concluir e voltar ao bazar
            </button>
          )}

          <p
            className={`pix-status ${status === "pago" ? "pix-status-pago" : ""}`}
          >
            {status === "pago"
              ? "Status: pagamento confirmado"
              : segundos === 0
                ? "Status: Pix expirado"
                : "Status: aguardando pagamento"}
          </p>
        </aside>
      </div>
    </>
  );
}
