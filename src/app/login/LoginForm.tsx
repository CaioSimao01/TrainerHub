"use client";
import { useActionState, useState } from "react";
import { LogoMark } from "@/components/Logo";
import { SubmitButton } from "@/components/SubmitButton";
import { cadastrar, entrar } from "./actions";

export function LoginForm({ erroInicial }: { erroInicial?: string }) {
  const [modo, setModo] = useState<"entrar" | "cadastrar">("entrar");
  const [estadoE, acaoEntrar] = useActionState(entrar, erroInicial ? { erro: "Não foi possível confirmar o link. Tente entrar novamente." } : null);
  const [estadoC, acaoCadastrar] = useActionState(cadastrar, null);
  const estado = modo === "entrar" ? estadoE : estadoC;

  return (
    <div className="auth">
      <div className="card">
        <div className="who" style={{ marginBottom: 18 }}>
          <LogoMark size={44} />
          <span className="disp" style={{ fontSize: 34 }}>
            Trainer<span style={{ color: "var(--hubc)" }}>Hub</span>
          </span>
        </div>
        <h1 style={{ fontSize: 30, textTransform: "uppercase", marginBottom: 6 }}>
          {modo === "entrar" ? "Bora treinar." : "Crie sua conta"}
        </h1>
        <p className="mut" style={{ marginTop: 0 }}>
          {modo === "entrar" ? "Entre para ver seus alunos, fichas e mensalidades." : "Leva menos de um minuto. Você já começa com a carteira vazia."}
        </p>

        <div className="seg" role="tablist">
          <a href="#" role="tab" className={modo === "entrar" ? "on" : ""} onClick={(e) => { e.preventDefault(); setModo("entrar"); }}>Entrar</a>
          <a href="#" role="tab" className={modo === "cadastrar" ? "on" : ""} onClick={(e) => { e.preventDefault(); setModo("cadastrar"); }}>Criar conta</a>
        </div>

        {estado?.erro && <p className="erro" role="alert">{estado.erro}</p>}
        {estado?.ok && <p className="erro" role="status" style={{ background: "var(--soft)", color: "var(--teal)" }}>{estado.ok}</p>}

        <form action={modo === "entrar" ? acaoEntrar : acaoCadastrar} key={modo}>
          {modo === "cadastrar" && (
            <label className="lbl">Seu nome<input className="input" name="nome" autoComplete="name" required /></label>
          )}
          <label className="lbl">E-mail<input className="input" name="email" type="email" autoComplete="email" required /></label>
          <label className="lbl">Senha<input className="input" name="senha" type="password" minLength={6}
            autoComplete={modo === "entrar" ? "current-password" : "new-password"} required /></label>
          <SubmitButton className="btn cta" pendente="Aguarde…">
            {modo === "entrar" ? "Entrar" : "Criar conta"}
          </SubmitButton>
        </form>
      </div>
    </div>
  );
}
