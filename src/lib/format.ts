export const DIAS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

export const brl = (v: number | string | null | undefined) =>
  Number(v ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const dec = (v: number | string) =>
  Number(v).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** "2026-12-05" -> "05/12/2026" (sem passar por fuso horário) */
export const fdata = (s?: string | null) => (s ? s.slice(0, 10).split("-").reverse().join("/") : "");

/** "2026-12-01" -> "dez/2026" */
export const fmes = (s: string) => {
  const [y, m] = s.split("-");
  return `${MESES[Number(m) - 1]}/${y}`;
};

export const hora = (h: string) => h.slice(0, 5);

export const iniciais = (nome: string) =>
  nome.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase();

/** Data e hora atuais no fuso de Brasília, independente do servidor */
export function agoraSP() {
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hour12: false, weekday: "short",
  }).formatToParts(new Date());
  const get = (t: string) => partes.find((p) => p.type === t)?.value ?? "";
  const hoje = `${get("year")}-${get("month")}-${get("day")}`;
  const dow = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  return { hoje, mes: `${hoje.slice(0, 7)}-01`, dow, hora: Number(get("hour")) % 24 };
}

export const temAlerta = (a: { lesoes: string | null; restricoes: string | null }) =>
  Boolean(a.restricoes?.trim()) || Boolean(a.lesoes?.trim() && !/^nenhuma/i.test(a.lesoes.trim()));

const GR = [
  "linear-gradient(135deg,#13A89E,#0E6E73)",
  "linear-gradient(135deg,#FF6B4A,#E0453A)",
  "linear-gradient(135deg,#2F6F8F,#163B41)",
  "linear-gradient(135deg,#8FBF3A,#3F8F5A)",
  "linear-gradient(135deg,#F2A93B,#E0703A)",
];
export const gradiente = (nome: string) => GR[[...nome].reduce((s, c) => s + c.charCodeAt(0), 0) % GR.length];

/** "Seg 07:00, Qui 18:30" -> [{dia_semana:1,hora:"07:00"}, ...] */
export function lerHorarios(txt: string) {
  const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().slice(0, 3);
  const dias = DIAS.map(norm);
  return txt
    .split(/[,;]/)
    .map((s) => s.trim().match(/^(\S+)\s+(\d{1,2}):(\d{2})$/))
    .filter((m): m is RegExpMatchArray => Boolean(m))
    .map((m) => ({ dia_semana: dias.indexOf(norm(m[1])), hora: `${m[2].padStart(2, "0")}:${m[3]}` }))
    .filter((h) => h.dia_semana >= 0 && Number(h.hora.slice(0, 2)) < 24 && Number(h.hora.slice(3)) < 60);
}

export const escreverHorarios = (hs: { dia_semana: number; hora: string }[]) =>
  [...hs].sort((a, b) => a.dia_semana - b.dia_semana || a.hora.localeCompare(b.hora))
    .map((h) => `${DIAS[h.dia_semana]} ${hora(h.hora)}`).join(", ");
