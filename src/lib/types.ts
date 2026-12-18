export type Modalidade = "Presencial" | "Online";

export interface Aluno {
  id: string;
  nome: string;
  telefone: string | null;
  modalidade: Modalidade;
  mensalidade: number;
  dia_vencimento: number;
  objetivo: string | null;
  preferencias: string | null;
  lesoes: string | null;
  restricoes: string | null;
  observacoes: string | null;
  consentimento_saude: boolean;
  consentimento_em: string | null;
  inicio: string;
}

export interface Horario {
  id: string;
  aluno_id: string;
  dia_semana: number;
  hora: string;
}

export interface Exercicio {
  id?: string;
  nome: string;
  series: string | null;
  repeticoes: string | null;
  carga: string | null;
  ordem?: number;
}

export interface Ficha {
  id: string;
  aluno_id: string;
  nome: string;
  atualizado_em: string;
  exercicios: Exercicio[];
}

export interface Avaliacao {
  id: string;
  aluno_id: string;
  data: string;
  peso: number;
  gordura: number;
  cintura: number;
}

export interface Mensalidade {
  id: string;
  aluno_id: string;
  mes: string;
  valor: number;
  pago: boolean;
  pago_em: string | null;
}

export interface Historico {
  id: string;
  data: string;
  descricao: string;
}

export type EstadoForm = { erro?: string; ok?: string } | null;
