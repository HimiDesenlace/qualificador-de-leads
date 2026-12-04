/**
 * Qualificação COMPLETA: BANT (Budget, Authority, Need, Timeline) + prontidão operacional.
 *
 * IMPORTANTE: os pesos são um critério DIDÁTICO do meu estudo. O BANT é um modelo
 * conhecido de vendas, mas a forma de pontuar cada pilar aqui foi definida por mim
 * a partir da rotina de SDR numa consultoria de importação. Não é um método oficial.
 *
 * Cada pilar vale até 25 pontos (total BANT = 100):
 *
 * BUDGET (orçamento)            AUTHORITY (decisão)            NEED (necessidade)               TIMELINE (prazo)
 * - Ticket do 1º lote: até 14   - Papel na decisão: até 15     - Interesse principal: até 10    - Prazo para começar: até 15
 * - Verba separada: até 8       - Outros decisores: até 10     - Produto/NCM definido: até 8    - Gatilho com data: até 10
 * - Já estimou o custo: 3                                      - Volume: até 7
 *
 * Um pilar está "batido" quando tem pelo menos 60% dos pontos (15 de 25).
 *
 * Faixas do total: 70+ quente · 40–69 morno · abaixo de 40 frio.
 * Travas (o lead fica no máximo morno):
 * - Authority abaixo de 8: ainda não falei com quem decide.
 * - Sem prazo definido: sem data não há reunião urgente.
 *
 * Prontidão operacional (0–100, NÃO entra no BANT; muda o próximo passo e o roteiro):
 * experiência com importação, CNPJ, habilitação no Siscomex (Radar) e contato com fornecedor.
 *
 * Canal de origem e objeções não pontuam: entram no histórico, nos filtros e no roteiro.
 */
import type { ImportExperience, Interest, StartWindow, Temperature } from "./qualify.ts";

export type Pillar = "budget" | "authority" | "need" | "timeline";
export type Ticket = "nao_sabe" | "ate_10k" | "10k_50k" | "50k_150k" | "acima_150k";
export type Reserved = "sim" | "parcial" | "nao";
export type Role = "decisor" | "influenciador" | "pesquisador";
export type OtherDeciders = "sozinho" | "socio_participa" | "precisa_convencer";
export type ProductKnowledge = "ncm_definida" | "produto_definido" | "escolhendo";
export type Volume = "conteiner_cheio" | "carga_fracionada" | "amostras";
export type Radar = "ilimitada" | "limitada" | "em_andamento" | "nao_tem";
export type Channel = "indicacao" | "anuncio" | "conteudo_organico" | "evento" | "outbound" | "outro";
export type Objection = "preco_consultoria" | "fazer_sozinho" | "medo_burocracia" | "cambio" | "sem_caixa" | "falar_socio" | "momento";

export interface FullInput {
  // Budget
  ticket: Ticket;
  reserved: Reserved;
  knowsTotalCost: boolean;
  // Authority
  role: Role;
  otherDeciders: OtherDeciders;
  // Need
  interest: Interest;
  product: ProductKnowledge;
  volume: Volume;
  // Timeline
  startWindow: StartWindow;
  hasTrigger: boolean;
  // Prontidão operacional
  importExperience: ImportExperience;
  hasCnpj: boolean;
  radar: Radar;
  talkedToSupplier: boolean;
  // Contexto (não pontua)
  channel: Channel;
  objections: Objection[];
}

type Options<K extends string> = Record<K, { label: string; points: number }>;

export const PILLAR_MAX = 25;
export const PILLAR_HIT_RATIO = 0.6;
export const HOT = 70;
export const WARM = 40;
export const AUTHORITY_LOCK = 8;

export const PILLAR_LABEL: Record<Pillar, string> = {
  budget: "Budget · orçamento",
  authority: "Authority · decisão",
  need: "Need · necessidade",
  timeline: "Timeline · prazo",
};

export const TICKET: Options<Ticket> = {
  nao_sabe: { label: "Não sabe", points: 2 },
  ate_10k: { label: "Até US$ 10 mil", points: 4 },
  "10k_50k": { label: "US$ 10–50 mil", points: 8 },
  "50k_150k": { label: "US$ 50–150 mil", points: 12 },
  acima_150k: { label: "Acima de US$ 150 mil", points: 14 },
};
export const RESERVED: Options<Reserved> = {
  sim: { label: "Sim", points: 8 },
  parcial: { label: "Em parte", points: 4 },
  nao: { label: "Não", points: 0 },
};
export const KNOWS_COST_POINTS = 3;

export const ROLE: Options<Role> = {
  decisor: { label: "Dono / sócio que decide", points: 15 },
  influenciador: { label: "Gerente que influencia", points: 8 },
  pesquisador: { label: "Pesquisando para alguém", points: 3 },
};
export const OTHER_DECIDERS: Options<OtherDeciders> = {
  sozinho: { label: "Decide sozinho", points: 10 },
  socio_participa: { label: "Com sócio que participa da conversa", points: 7 },
  precisa_convencer: { label: "Precisa convencer quem não participa", points: 2 },
};

export const INTEREST_FULL: Options<Interest> = {
  consultoria: { label: "Consultoria de importação", points: 10 },
  canton_fair: { label: "Imersão Canton Fair", points: 8 },
  pesquisando: { label: "Ainda pesquisando", points: 2 },
};
export const PRODUCT: Options<ProductKnowledge> = {
  ncm_definida: { label: "Produto e NCM definidos", points: 8 },
  produto_definido: { label: "Produto definido, sem NCM", points: 5 },
  escolhendo: { label: "Ainda escolhendo o produto", points: 1 },
};
export const VOLUME: Options<Volume> = {
  conteiner_cheio: { label: "Contêiner cheio", points: 7 },
  carga_fracionada: { label: "Carga fracionada", points: 5 },
  amostras: { label: "Amostras / lote pequeno", points: 2 },
};

export const START_FULL: Options<StartWindow> = {
  ate_30_dias: { label: "Até 30 dias", points: 15 },
  "1_a_3_meses": { label: "1 a 3 meses", points: 10 },
  mais_de_3_meses: { label: "Mais de 3 meses", points: 4 },
  sem_prazo: { label: "Sem prazo", points: 0 },
};
export const TRIGGER_POINTS = 10;

export const EXPERIENCE_READY: Options<ImportExperience> = {
  ja_importa: { label: "Já importa", points: 30 },
  ja_tentou: { label: "Já tentou", points: 15 },
  nunca_importou: { label: "Nunca importou", points: 0 },
};
export const RADAR: Options<Radar> = {
  ilimitada: { label: "Habilitado · ilimitada", points: 30 },
  limitada: { label: "Habilitado · limitada", points: 25 },
  em_andamento: { label: "Pedido em andamento", points: 10 },
  nao_tem: { label: "Não tem", points: 0 },
};
export const CNPJ_READY_POINTS = 20;
export const SUPPLIER_READY_POINTS = 20;

export const CHANNEL_LABEL: Record<Channel, string> = {
  indicacao: "Indicação",
  anuncio: "Anúncio (inbound)",
  conteudo_organico: "Conteúdo orgânico",
  evento: "Evento / feira",
  outbound: "Prospecção ativa",
  outro: "Outro",
};

export const OBJECTIONS: Record<Objection, { label: string; pillar: Pillar; handling: string }> = {
  preco_consultoria: { label: "Achou caro", pillar: "budget", handling: "Mostrar quanto custa errar na primeira importação (frete, tributo, fornecedor) comparado ao valor da consultoria." },
  fazer_sozinho: { label: "Quer fazer sozinho", pillar: "need", handling: "Perguntar o que já sabe de NCM, Radar e frete; oferecer o checklist de documentos para ele ver o tamanho do processo." },
  medo_burocracia: { label: "Medo da burocracia", pillar: "need", handling: "Explicar as etapas em ordem (habilitação, compra, embarque, despacho) e quem cuida de cada uma." },
  cambio: { label: "Medo do câmbio", pillar: "budget", handling: "Explicar que a simulação usa uma cotação de referência e que dá para planejar margem para variação." },
  sem_caixa: { label: "Sem caixa agora", pillar: "budget", handling: "Entender quando entra o caixa e propor começar pelo estudo de viabilidade ou por amostras." },
  falar_socio: { label: "Precisa falar com o sócio", pillar: "authority", handling: "Propor a próxima conversa já com o sócio, num horário que sirva para os dois." },
  momento: { label: "Não é o momento", pillar: "timeline", handling: "Descobrir o que precisa acontecer para ser o momento (feira, estação, fim de estoque) e marcar a data." },
};

export interface PillarScore {
  pillar: Pillar;
  points: number;
  max: number;
  hit: boolean;
  items: { label: string; answer: string; points: number; max: number }[];
}

export interface FullResult {
  total: number;
  temperature: Temperature;
  pillars: Record<Pillar, PillarScore>;
  pillarsHit: number;
  locks: string[];
  readiness: number;
  readinessGaps: string[];
  reason: string;
  nextStep: { title: string; description: string };
  script: { topic: string; questions: string[] }[];
}

const maxOf = (o: Options<string>) => Math.max(...Object.values(o).map((v) => v.points));
const pick = <K extends string>(o: Options<K>, k: K, label: string) => ({ label, answer: o[k].label, points: o[k].points, max: maxOf(o) });
const yes = (v: boolean, pts: number, label: string) => ({ label, answer: v ? "Sim" : "Não", points: v ? pts : 0, max: pts });

function pillar(p: Pillar, items: PillarScore["items"]): PillarScore {
  const points = items.reduce((s, i) => s + i.points, 0);
  const max = items.reduce((s, i) => s + i.max, 0);
  return { pillar: p, points, max, hit: points >= max * PILLAR_HIT_RATIO, items };
}

export function scorePillars(i: FullInput): Record<Pillar, PillarScore> {
  return {
    budget: pillar("budget", [pick(TICKET, i.ticket, "Ticket do primeiro lote"), pick(RESERVED, i.reserved, "Verba separada"), yes(i.knowsTotalCost, KNOWS_COST_POINTS, "Já estimou o custo total")]),
    authority: pillar("authority", [pick(ROLE, i.role, "Papel na decisão"), pick(OTHER_DECIDERS, i.otherDeciders, "Outros decisores")]),
    need: pillar("need", [pick(INTEREST_FULL, i.interest, "Interesse"), pick(PRODUCT, i.product, "Produto / NCM"), pick(VOLUME, i.volume, "Volume")]),
    timeline: pillar("timeline", [pick(START_FULL, i.startWindow, "Prazo para começar"), yes(i.hasTrigger, TRIGGER_POINTS, "Gatilho com data")]),
  };
}

export function readinessOf(i: FullInput): { score: number; gaps: string[] } {
  const gaps: string[] = [];
  if (i.importExperience === "nunca_importou") gaps.push("primeira importação");
  if (!i.hasCnpj) gaps.push("sem CNPJ para importar");
  if (i.radar === "nao_tem") gaps.push("sem habilitação no Siscomex (Radar)");
  if (i.radar === "em_andamento") gaps.push("Radar em andamento");
  if (!i.talkedToSupplier) gaps.push("sem fornecedor em vista");
  const score = EXPERIENCE_READY[i.importExperience].points + (i.hasCnpj ? CNPJ_READY_POINTS : 0) + RADAR[i.radar].points + (i.talkedToSupplier ? SUPPLIER_READY_POINTS : 0);
  return { score, gaps };
}

/** Perguntas sugeridas para a próxima conversa, só sobre o que ainda falta. */
export function buildScript(i: FullInput, pillars: Record<Pillar, PillarScore>): FullResult["script"] {
  const script: FullResult["script"] = [];
  const add = (topic: string, questions: string[]) => questions.length && script.push({ topic, questions });

  if (!pillars.budget.hit) {
    add("Budget", [
      ...(i.ticket === "nao_sabe" || i.ticket === "ate_10k" ? ["Quanto você imagina investir no primeiro lote, em dólar?"] : []),
      ...(i.reserved !== "sim" ? ["Esse valor já está separado ou depende de alguma entrada de caixa?"] : []),
      ...(!i.knowsTotalCost ? ["Você já viu quanto o produto custa depois de frete e tributos? Posso simular com você."] : []),
    ]);
  }
  if (!pillars.authority.hit) {
    add("Authority", [
      ...(i.role !== "decisor" ? ["Quem mais participa da decisão de importar?"] : []),
      ...(i.otherDeciders === "precisa_convencer" ? ["Faz sentido a próxima conversa já com essa pessoa junto?"] : []),
    ]);
  }
  if (!pillars.need.hit) {
    add("Need", [
      ...(i.interest === "pesquisando" ? ["O que te fez pesquisar sobre importação agora?"] : []),
      ...(i.product !== "ncm_definida" ? ["Qual produto você quer trazer? Tem foto, ficha técnica ou link de referência?"] : []),
      ...(i.volume === "amostras" ? ["Depois das amostras, qual seria o volume de um pedido normal?"] : []),
    ]);
  }
  if (!pillars.timeline.hit) {
    add("Timeline", [
      ...(i.startWindow === "sem_prazo" || i.startWindow === "mais_de_3_meses" ? ["Para quando você precisa do produto no estoque?"] : []),
      ...(!i.hasTrigger ? ["Tem alguma data que puxa isso: feira, estação do ano, fim de estoque, lançamento?"] : []),
    ]);
  }
  const ops: string[] = [];
  if (!i.hasCnpj) ops.push("A importação seria por empresa? Qual o regime tributário dela?");
  if (i.radar === "nao_tem") ops.push("A empresa já tem habilitação no Siscomex (o Radar)? Sabe qual modalidade?");
  if (!i.talkedToSupplier) ops.push("Já falou com algum fornecedor ou quer ajuda para encontrar?");
  add("Prontidão operacional", ops);
  if (i.objections.length) add("Objeções levantadas", i.objections.map((o) => `${OBJECTIONS[o].label}: ${OBJECTIONS[o].handling}`));
  return script;
}

export function qualifyFull(i: FullInput): FullResult {
  const pillars = scorePillars(i);
  const total = Object.values(pillars).reduce((s, p) => s + p.points, 0);
  const pillarsHit = Object.values(pillars).filter((p) => p.hit).length;
  let temperature: Temperature = total >= HOT ? "quente" : total >= WARM ? "morno" : "frio";
  const locks: string[] = [];
  if (pillars.authority.points < AUTHORITY_LOCK) locks.push("Ainda não falei com quem decide (Authority abaixo de 8).");
  if (i.startWindow === "sem_prazo") locks.push("Sem prazo definido.");
  if (temperature === "quente" && locks.length) temperature = "morno";

  const { score: readiness, gaps } = readinessOf(i);
  const weakest = (Object.values(pillars) as PillarScore[]).reduce((a, b) => (b.points / b.max < a.points / a.max ? b : a));

  let nextStep: FullResult["nextStep"];
  if (temperature === "quente") {
    const prep = [i.interest === "canton_fair" ? "objetivo e datas da viagem para a feira" : "produto, volume e fornecedor"];
    if (gaps.length) prep.push(`e tratar: ${gaps.join(", ")}`);
    nextStep = { title: "Agendar reunião", description: `Marcar com o consultor ainda esta semana. Levar para a reunião: ${prep.join(" ")}.` };
  } else if (temperature === "morno") {
    nextStep = { title: "Nutrir", description: `Retomar em até 7 dias focando no pilar mais fraco (${PILLAR_LABEL[weakest.pillar]}), com o roteiro abaixo.` };
  } else {
    nextStep = { title: "Não priorizar agora", description: "Registrar, enviar material de estudo e reavaliar em 30 dias ou quando o lead voltar a falar." };
  }

  const hitNames = (Object.values(pillars) as PillarScore[]).filter((p) => p.hit).map((p) => p.pillar[0]!.toUpperCase());
  const reason = locks.length && total >= HOT
    ? `Pontuação de lead quente, mas com trava: ${locks.join(" ")}`
    : `${pillarsHit} de 4 pilares batidos${hitNames.length ? ` (${hitNames.join(", ")})` : ""}; o mais fraco é ${PILLAR_LABEL[weakest.pillar]}.`;

  return { total, temperature, pillars, pillarsHit, locks, readiness, readinessGaps: gaps, reason, nextStep, script: buildScript(i, pillars) };
}

/** Pontos do polígono do gráfico de radar (SVG), na ordem B, A, N, T, começando no topo e girando no sentido horário. */
export function radarPoints(values: number[], max: number, radius: number, center: number): [number, number][] {
  const n = values.length;
  return values.map((v, k) => {
    const r = (Math.max(0, Math.min(v, max)) / max) * radius;
    const angle = -Math.PI / 2 + (2 * Math.PI * k) / n;
    return [round2(center + r * Math.cos(angle)), round2(center + r * Math.sin(angle))];
  });
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
