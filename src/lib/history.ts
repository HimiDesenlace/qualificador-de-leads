import { CHANNEL_LABEL, OBJECTIONS, PILLAR_LABEL, type Channel, type FullInput, type Pillar } from "./bant.ts";
import { INTEREST_OPTIONS, type Interest, type Temperature } from "./qualify.ts";
import { toCsv } from "./csv.ts";

/** Qualificação completa (BANT) guardada no histórico. */
export interface FullRecord {
  id: string;
  leadName: string;
  company: string;
  email: string;
  notes: string;
  input: FullInput;
  total: number;
  temperature: Temperature;
  pillars: Record<Pillar, number>;
  readiness: number;
  savedAt: string; // ISO 8601
}

export const HISTORY_KEY = "qualificador-de-leads:completo:v1";

export interface HistoryFilter {
  temperature: Temperature | "todos";
  channel: Channel | "todos";
  interest: Interest | "todos";
  /** Só leads em que este pilar NÃO foi batido (abaixo de 15). */
  missingPillar: Pillar | "nenhum";
  search: string;
}

export const EMPTY_FILTER: HistoryFilter = { temperature: "todos", channel: "todos", interest: "todos", missingPillar: "nenhum", search: "" };

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function filterHistory(list: FullRecord[], f: HistoryFilter): FullRecord[] {
  const q = norm(f.search.trim());
  return list
    .filter((r) => f.temperature === "todos" || r.temperature === f.temperature)
    .filter((r) => f.channel === "todos" || r.input.channel === f.channel)
    .filter((r) => f.interest === "todos" || r.input.interest === f.interest)
    .filter((r) => f.missingPillar === "nenhum" || r.pillars[f.missingPillar] < 15)
    .filter((r) => !q || norm(`${r.leadName} ${r.company} ${r.email} ${r.notes}`).includes(q))
    .sort((a, b) => b.savedAt.localeCompare(a.savedAt));
}

/** Conversão do histórico por canal: quantos leads e quantos quentes vieram de cada canal. */
export function byChannel(list: FullRecord[]): { channel: Channel; total: number; quentes: number }[] {
  const map = new Map<Channel, { total: number; quentes: number }>();
  for (const r of list) {
    const c = map.get(r.input.channel) ?? { total: 0, quentes: 0 };
    c.total++;
    if (r.temperature === "quente") c.quentes++;
    map.set(r.input.channel, c);
  }
  return [...map.entries()].map(([channel, v]) => ({ channel, ...v })).sort((a, b) => b.total - a.total);
}

export function historyToCsv(list: FullRecord[]): string {
  const header = ["Lead", "Empresa", "E-mail", "Salvo em", "Temperatura", "Total BANT", ...(["budget", "authority", "need", "timeline"] as Pillar[]).map((p) => PILLAR_LABEL[p]), "Prontidão", "Interesse", "Canal", "Objeções", "Observação"];
  const rows = list.map((r) => [
    r.leadName,
    r.company,
    r.email,
    r.savedAt.slice(0, 10),
    r.temperature,
    r.total,
    r.pillars.budget,
    r.pillars.authority,
    r.pillars.need,
    r.pillars.timeline,
    r.readiness,
    INTEREST_OPTIONS[r.input.interest].label,
    CHANNEL_LABEL[r.input.channel],
    r.input.objections.map((o) => OBJECTIONS[o].label).join(", "),
    r.notes,
  ]);
  return toCsv(header, rows, { bom: true });
}

function isRecord(v: unknown): v is FullRecord {
  if (!v || typeof v !== "object") return false;
  const r = v as Record<string, unknown>;
  const p = r.pillars as Record<string, unknown> | undefined;
  const i = r.input as Record<string, unknown> | undefined;
  return (
    typeof r.id === "string" &&
    typeof r.leadName === "string" &&
    typeof r.total === "number" &&
    (r.temperature === "quente" || r.temperature === "morno" || r.temperature === "frio") &&
    typeof r.savedAt === "string" &&
    !!p && ["budget", "authority", "need", "timeline"].every((k) => typeof p[k] === "number") &&
    !!i && typeof i.channel === "string" && Array.isArray(i.objections)
  );
}

export function parseHistory(raw: string | null): FullRecord[] | null {
  if (raw === null) return null;
  try {
    const data: unknown = JSON.parse(raw);
    return Array.isArray(data) ? data.filter(isRecord) : [];
  } catch {
    return [];
  }
}
