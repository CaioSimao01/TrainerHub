"use client";
import { useEffect, useState } from "react";
import { IconMoon, IconSun } from "./Icons";

const KEY = "trainerhub-tema";

export function ThemeToggle({ compacto = false }: { compacto?: boolean }) {
  const [escuro, setEscuro] = useState<boolean | null>(null);

  useEffect(() => {
    setEscuro(document.documentElement.dataset.theme === "dark");
  }, []);

  function alternar() {
    const novo = escuro ? "light" : "dark";
    document.documentElement.dataset.theme = novo;
    try { localStorage.setItem(KEY, novo); } catch {}
    setEscuro(!escuro);
  }

  if (escuro === null) return <span style={{ width: 44, height: 44 }} />;
  const rotulo = escuro ? "Mudar para o modo claro" : "Mudar para o modo escuro";
  return (
    <button type="button" className="tbtn" onClick={alternar} aria-label={rotulo}
      style={compacto ? { width: 44, padding: 0, justifyContent: "center", marginLeft: "auto" } : undefined}>
      {escuro ? <IconSun /> : <IconMoon />}
      {!compacto && (escuro ? "Modo claro" : "Modo escuro")}
    </button>
  );
}

// Script que roda antes da página aparecer, para não piscar no tema errado
export const temaInicialScript = `(function(){try{var t=localStorage.getItem('${KEY}');if(!t){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.dataset.theme=t}catch(e){}})();`;
