import { gradiente, iniciais } from "@/lib/format";

export function Avatar({ nome, size }: { nome: string; size?: number }) {
  const style: React.CSSProperties = { background: gradiente(nome) };
  if (size) Object.assign(style, { width: size, height: size, fontSize: size * 0.42, borderRadius: size * 0.32 });
  return <span className="av" style={style}>{iniciais(nome)}</span>;
}
