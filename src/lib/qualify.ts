/**
 * Qualificação de leads de consultoria de importação.
 *
 * IMPORTANTE: esta pontuação é um critério DIDÁTICO criado no meu estudo,
 * a partir do que observo na rotina de SDR. Não é um método oficial
 * (não é BANT, GPCT nem o processo de nenhuma empresa).
 *
 * Critérios e pesos (máximo 100 pontos):
 *
 * | Critério                         | Opção                         | Pontos |
 * | -------------------------------- | ----------------------------- | ------ |
 * | Experiência com importação       | Já importa                    | 25     |
 * |                                  | Já tentou / fez compras pequenas | 15  |
 * |                                  | Nunca importou                | 5      |
 * | Empresa com CNPJ                 | Sim                           | 20     |
 * |                                  | Não                           | 0      |
 * | Interesse principal              | Consultoria de importação     | 25     |
 * |                                  | Imersão Canton Fair           | 20     |
 * |                                  | Ainda pesquisando             | 5      |
 * | Prazo para começar               | Até 30 dias                   | 20     |
 * |                                  | 1 a 3 meses                   | 12     |
 * |                                  | Mais de 3 meses               | 5      |
 * |                                  | Sem prazo definido            | 0      |
 * | Já falou com fornecedor          | Sim                           | 10     |
 * |                                  | Não                           | 0      |
 *
 * Faixas: 70 ou mais = quente · 40 a 69 = morno · abaixo de 40 = frio.
 *
 * Trava: lead "sem prazo definido" nunca é classificado como quente
 * (fica no máximo morno), porque sem prazo não há reunião urgente para marcar.
 */

export type ImportExperience = "ja_importa" | "ja_tentou" | "nunca_importou";
export type Interest = "consultoria" | "canton_fair" | "pesquisando";
export type StartWindow = "ate_30_dias" | "1_a_3_meses" | "mais_de_3_meses" | "sem_prazo";
export type Temperature = "quente" | "morno" | "frio";

export interface QualificationInput {
  importExperience: ImportExperience;
  hasCnpj: boolean;
  interest: Interest;
  startWindow: StartWindow;
  talkedToSupplier: boolean;
}

export interface CriterionResult {
  criterion: string;
  answer: string;
  points: number;
  max: number;
}

export interface NextStep {
  action: "agendar_reuniao" | "nutrir" | "nao_priorizar";
  title: string;
  description: string;
}

export interface QualificationResult {
  score: number;
  temperature: Temperature;
  criteria: CriterionResult[];
  /** Frase curta explicando a classificação. */
  reason: string;
  capped: boolean;
  nextStep: NextStep;
}

export const HOT_THRESHOLD = 70;
export const WARM_THRESHOLD = 40;

export const EXPERIENCE_OPTIONS: Record<ImportExperience, { label: string; points: number }> = {
  ja_importa: { label: "Já importa", points: 25 },
  ja_tentou: { label: "Já tentou / fez compras pequenas", points: 15 },
  nunca_importou: { label: "Nunca importou", points: 5 },
};

export const INTEREST_OPTIONS: Record<Interest, { label: string; points: number }> = {
  consultoria: { label: "Consultoria de importação", points: 25 },
  canton_fair: { label: "Imersão Canton Fair", points: 20 },
  pesquisando: { label: "Ainda pesquisando", points: 5 },
};

export const START_OPTIONS: Record<StartWindow, { label: string; points: number }> = {
  ate_30_dias: { label: "Até 30 dias", points: 20 },
  "1_a_3_meses": { label: "1 a 3 meses", points: 12 },
  mais_de_3_meses: { label: "Mais de 3 meses", points: 5 },
  sem_prazo: { label: "Sem prazo definido", points: 0 },
};

export const CNPJ_POINTS = 20;
export const SUPPLIER_POINTS = 10;

function maxOf(options: Record<string, { points: number }>): number {
  return Math.max(...Object.values(options).map((o) => o.points));
}

export const MAX_SCORE =
  maxOf(EXPERIENCE_OPTIONS) + CNPJ_POINTS + maxOf(INTEREST_OPTIONS) + maxOf(START_OPTIONS) + SUPPLIER_POINTS;

export function temperatureFor(score: number): Temperature {
  if (score >= HOT_THRESHOLD) return "quente";
  if (score >= WARM_THRESHOLD) return "morno";
  return "frio";
}

export function nextStepFor(temperature: Temperature, input: QualificationInput): NextStep {
  if (temperature === "quente") {
    return {
      action: "agendar_reuniao",
      title: "Agendar reunião",
      description:
        input.interest === "canton_fair"
          ? "Marcar a conversa sobre a Imersão Canton Fair ainda esta semana e confirmar datas e objetivo da viagem."
          : "Marcar a reunião com o consultor ainda esta semana e levar o produto e o volume que o lead quer importar.",
    };
  }
  if (temperature === "morno") {
    const gaps: string[] = [];
    if (!input.hasCnpj) gaps.push("se vai importar por empresa");
    if (input.startWindow === "sem_prazo" || input.startWindow === "mais_de_3_meses") gaps.push("o prazo");
    if (!input.talkedToSupplier) gaps.push("se já tem fornecedor em vista");
    return {
      action: "nutrir",
      title: "Nutrir",
      description:
        "Enviar conteúdo útil (custo de importação, como escolher fornecedor) e retomar o contato em até 7 dias" +
        (gaps.length ? `, entendendo ${gaps.join(", ")}.` : "."),
    };
  }
  return {
    action: "nao_priorizar",
    title: "Não priorizar agora",
    description: "Registrar o contato, deixar material de estudo e reavaliar em 30 dias ou quando o lead voltar a falar.",
  };
}

export function qualify(input: QualificationInput): QualificationResult {
  const exp = EXPERIENCE_OPTIONS[input.importExperience];
  const interest = INTEREST_OPTIONS[input.interest];
  const start = START_OPTIONS[input.startWindow];

  const criteria: CriterionResult[] = [
    { criterion: "Experiência com importação", answer: exp.label, points: exp.points, max: maxOf(EXPERIENCE_OPTIONS) },
    { criterion: "Empresa com CNPJ", answer: input.hasCnpj ? "Sim" : "Não", points: input.hasCnpj ? CNPJ_POINTS : 0, max: CNPJ_POINTS },
    { criterion: "Interesse principal", answer: interest.label, points: interest.points, max: maxOf(INTEREST_OPTIONS) },
    { criterion: "Prazo para começar", answer: start.label, points: start.points, max: maxOf(START_OPTIONS) },
    {
      criterion: "Já falou com fornecedor",
      answer: input.talkedToSupplier ? "Sim" : "Não",
      points: input.talkedToSupplier ? SUPPLIER_POINTS : 0,
      max: SUPPLIER_POINTS,
    },
  ];

  const score = criteria.reduce((sum, c) => sum + c.points, 0);
  let temperature = temperatureFor(score);
  let capped = false;
  if (temperature === "quente" && input.startWindow === "sem_prazo") {
    temperature = "morno";
    capped = true;
  }

  return {
    score,
    temperature,
    criteria,
    reason: buildReason(temperature, criteria, capped),
    capped,
    nextStep: nextStepFor(temperature, input),
  };
}

function buildReason(temperature: Temperature, criteria: CriterionResult[], capped: boolean): string {
  if (capped) return "Pontuação de lead quente, mas sem prazo definido: fica como morno até ter uma data.";
  const strong = criteria.filter((c) => c.max > 0 && c.points === c.max).map((c) => lowerFirst(c.criterion));
  const weak = criteria.filter((c) => c.points <= c.max / 4).map((c) => lowerFirst(c.criterion));
  if (temperature === "quente") return `Pontos fortes: ${strong.join(", ") || "vários critérios altos"}.`;
  if (temperature === "frio") return `Pesou contra: ${weak.join(", ") || "pontuação baixa no geral"}.`;
  const parts: string[] = [];
  if (strong.length) parts.push(`a favor: ${strong.join(", ")}`);
  if (weak.length) parts.push(`falta: ${weak.join(", ")}`);
  return parts.length ? `${capitalize(parts.join("; "))}.` : "Pontuação intermediária em todos os critérios.";
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function lowerFirst(s: string): string {
  return s.charAt(0).toLowerCase() + s.slice(1);
}
