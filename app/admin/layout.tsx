"use client";
// =================================================================
// LAYOUT do painel admin: exige login.
// O login de verdade é do core. Aqui há duas formas de entrar:
//   - AUTH_MODO=local (desenvolvimento): escolher um perfil de teste;
//   - AUTH_MODO=core: colar o token do login do sistema principal.
// Só ADMIN e COORDENADOR passam (a API devolve 403 para os outros).
// =================================================================
import { ReactNode, useCallback, useEffect, useState } from "react";
import { CabecalhoAdmin } from "@/components/layout/CabecalhoAdmin";
import { Alerta, Carregando } from "@/components/ui/Avisos";
import { Botao } from "@/components/ui/Botao";
import { Campo, Selecao } from "@/components/ui/Campos";
import { Cartao } from "@/components/ui/Cartao";
import { lerTokenAdmin, salvarTokenAdmin } from "@/services/api";
import { gerarTokenDeTeste, modoDeLogin, quemSouEu } from "@/services/admin";

export default function LayoutAdmin({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<{ nome?: string; perfil: string } | null>(null);
  const [verificando, setVerificando] = useState(true);
  const [modo, setModo] = useState<"core" | "local" | null>(null);
  const [perfil, setPerfil] = useState("ADMIN");
  const [tokenColado, setTokenColado] = useState("");
  const [erro, setErro] = useState<string | null>(null);

  const conferir = useCallback(async () => {
    setVerificando(true);
    try {
      if (lerTokenAdmin()) {
        const eu = await quemSouEu();
        if (!["ADMIN", "COORDENADOR"].includes(eu.perfil)) throw new Error("Só administração e coordenação gerenciam eventos.");
        setUsuario(eu);
      }
    } catch (e) {
      salvarTokenAdmin(null);
      setErro((e as Error).message);
      setUsuario(null);
    } finally {
      setVerificando(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- confere o login salvo ao abrir o painel
    void conferir();
    modoDeLogin()
      .then((m) => setModo(m.modo))
      .catch(() => setModo(null));
  }, [conferir]);

  async function entrar() {
    setErro(null);
    try {
      const token = modo === "local" ? (await gerarTokenDeTeste(perfil)).token : tokenColado.trim();
      salvarTokenAdmin(token);
      await conferir();
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  function sair() {
    salvarTokenAdmin(null);
    setUsuario(null);
  }

  if (verificando) return <Carregando texto="Conferindo o login..." />;

  return (
    <>
      <CabecalhoAdmin usuario={usuario ? `${usuario.nome ?? "Usuário"} · ${usuario.perfil}` : undefined} aoSair={sair} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8">
        {usuario ? (
          children
        ) : (
          <Cartao className="mx-auto flex max-w-md flex-col gap-4">
            <h1 className="text-titulo-cartao">Entrar no painel de eventos</h1>
            {modo === "local" ? (
              <>
                <Alerta tipo="aviso">
                  Ambiente de desenvolvimento: entre com um perfil de teste (o login real é do sistema principal).
                </Alerta>
                <Selecao
                  rotulo="Perfil"
                  value={perfil}
                  onChange={(e) => setPerfil(e.target.value)}
                  opcoes={{ ADMIN: "Administrador", COORDENADOR: "Coordenação", PROFESSOR: "Professor (sem acesso)" }}
                />
              </>
            ) : (
              <Campo
                rotulo="Token do login do sistema principal"
                value={tokenColado}
                onChange={(e) => setTokenColado(e.target.value)}
                placeholder="cole aqui o token (Bearer)"
              />
            )}
            <Alerta tipo="erro">{erro}</Alerta>
            <Botao onClick={entrar}>Entrar com segurança</Botao>
          </Cartao>
        )}
      </main>
    </>
  );
}
