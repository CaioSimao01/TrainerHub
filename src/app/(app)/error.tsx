"use client";

export default function Erro({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="card" style={{ padding: 28 }}>
      <h1 className="titulo">Algo deu errado</h1>
      <p className="mut">{error.message || "Não foi possível carregar os dados."}</p>
      <p className="mut">Se for a primeira vez, confira se o arquivo supabase/schema.sql foi executado e se o .env.local está preenchido.</p>
      <button className="btn" onClick={reset}>Tentar de novo</button>
    </div>
  );
}
