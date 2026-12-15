import { useState, type ChangeEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

type TipoEvento = "bazar" | "apadrinhamento" | "";

const etapas = ["1. Tipo", "2. Dados", "3. Produtos ou pedidos", "4. Publicar"];

// "2026-12-25" -> "25/12/2026"
function formatarData(data: string) {
  if (!data) return "";
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

export default function EventoForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editando = Boolean(id);

  const [etapa, setEtapa] = useState(0);
  const [tipo, setTipo] = useState<TipoEvento>("");
  const [nome, setNome] = useState("");
  const [inicio, setInicio] = useState("");
  const [termino, setTermino] = useState("");
  const [descricao, setDescricao] = useState("");
  const [capa, setCapa] = useState<string | null>(null);
  const [nomeArquivo, setNomeArquivo] = useState("");

  const ultimaEtapa = etapas.length - 1;

  // etapa 1 só avança com tipo e nome preenchidos
  const podeContinuar = etapa !== 0 || (tipo !== "" && nome.trim() !== "");

  const periodo =
    inicio || termino
      ? `${formatarData(inicio) || "—"} a ${formatarData(termino) || "—"}`
      : "Período";

  function escolherImagem(e: ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0];
    if (!arquivo) return;
    setCapa(URL.createObjectURL(arquivo));
    setNomeArquivo(arquivo.name);
  }

  function salvarEContinuar() {
    if (etapa < ultimaEtapa) {
      setEtapa(etapa + 1);
      return;
    }
    // última etapa: aqui você enviaria os dados para a API
    console.log({ tipo, nome, inicio, termino, descricao });
    navigate("/eventos");
  }

  return (
    <>
      <header className="topbar">
        <Link to="/eventos" className="topbar-back">
          ← Eventos
        </Link>
        <h1 className="topbar-title">
          Eventos · {editando ? "Editar evento" : "Novo evento"} (admin)
        </h1>
        <span className="topbar-step">Rascunho salvo automaticamente</span>
      </header>

      <div className="form-page">
        {/* ---------- Abas das etapas ---------- */}
        <nav className="steps">
          {etapas.map((nomeEtapa, i) => (
            <button
              key={nomeEtapa}
              type="button"
              onClick={() => setEtapa(i)}
              className={`step ${etapa === i ? "step-ativo" : ""}`}
            >
              {nomeEtapa}
            </button>
          ))}
        </nav>

        <div className="form-layout">
          {/* ---------- Coluna esquerda ---------- */}
          <section className="form-card">
            {etapa === 0 && (
              <>
                <h2 className="checkout-title">Tipo de evento</h2>

                <label className="option">
                  <input
                    type="radio"
                    name="tipo"
                    checked={tipo === "bazar"}
                    onChange={() => setTipo("bazar")}
                  />
                  Bazar beneficente (vender itens com Pix)
                </label>

                <label className="option">
                  <input
                    type="radio"
                    name="tipo"
                    checked={tipo === "apadrinhamento"}
                    onChange={() => setTipo("apadrinhamento")}
                  />
                  Apadrinhamento escolar (doador escolhe uma criança)
                </label>

                <div className="field mt-6">
                  <label className="field-label" htmlFor="nome-evento">
                    Nome do evento
                  </label>
                  <input
                    id="nome-evento"
                    className="field-input"
                    placeholder="Ex.: Bazar de Natal 2026"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                  />
                </div>

                <div className="field-row">
                  <div className="field">
                    <label className="field-label" htmlFor="inicio">
                      Data de início
                    </label>
                    <input
                      id="inicio"
                      type="date"
                      className="field-input"
                      value={inicio}
                      onChange={(e) => setInicio(e.target.value)}
                    />
                  </div>

                  <div className="field">
                    <label className="field-label" htmlFor="termino">
                      Data de término
                    </label>
                    <input
                      id="termino"
                      type="date"
                      className="field-input"
                      min={inicio}
                      value={termino}
                      onChange={(e) => setTermino(e.target.value)}
                    />
                  </div>
                </div>

                <div className="field">
                  <label className="field-label" htmlFor="descricao">
                    Descrição
                  </label>
                  <textarea
                    id="descricao"
                    className="field-input field-textarea"
                    placeholder="Texto que aparece para o público"
                    value={descricao}
                    onChange={(e) => setDescricao(e.target.value)}
                  />
                </div>

                <label className="upload">
                  {nomeArquivo || "Upload de imagem de capa"}
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={escolherImagem}
                  />
                </label>
              </>
            )}

            {etapa > 0 && (
              <p className="cart-empty">
                {etapas[etapa]} · em construção
              </p>
            )}
          </section>

          {/* ---------- Coluna direita: prévia ---------- */}
          <aside>
            <h2 className="preview-title">Prévia do público</h2>

            <div className="preview-card">
              {capa ? (
                <img
                  src={capa}
                  alt="Capa do evento"
                  className="preview-cover object-cover"
                />
              ) : (
                <div className="preview-cover">capa</div>
              )}

              <h3 className="preview-name">{nome || "Nome do evento"}</h3>
              <p className="preview-meta">{periodo} · Rascunho</p>
            </div>

            <p className="preview-note">
              Ao publicar, o evento aparece na página Início e fica disponível
              para compra ou apadrinhamento.
            </p>

            <div className="form-actions">
              <button
                type="button"
                className="btn btn-primary py-3"
                disabled={!podeContinuar}
                onClick={salvarEContinuar}
              >
                {etapa === ultimaEtapa ? "Publicar evento" : "Salvar e continuar"}
              </button>

              <Link to="/eventos" className="btn btn-outline py-3 text-center">
                Cancelar
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}