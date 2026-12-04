import type { QualificationInput, Temperature } from "./qualify.ts";

/** Uma qualificação guardada para revisar depois. */
export interface SavedQualification {
  id: string;
  leadName: string;
  company: string;
  email: string;
  notes: string;
  input: QualificationInput;
  score: number;
  temperature: Temperature;
  savedAt: string; // ISO 8601
}

export const STORAGE_KEY = "qualificador-de-leads:v1";

const TEMPERATURE_ORDER: Record<Temperature, number> = { quente: 0, morno: 1, frio: 2 };

/** Adiciona no topo da lista. Não muda a lista original. */
export function addQualification(list: SavedQualification[], item: SavedQualification): SavedQualification[] {
  return [item, ...list.filter((q) => q.id !== item.id)];
}

export function removeQualification(list: SavedQualification[], id: string): SavedQualification[] {
  return list.filter((q) => q.id !== id);
}

export function filterByTemperature(list: SavedQualification[], t: Temperature | "todos"): SavedQualification[] {
  return t === "todos" ? list : list.filter((q) => q.temperature === t);
}

/** Quentes primeiro; dentro da mesma temperatura, maior pontuação e depois o mais recente. */
export function sortForReview(list: SavedQualification[]): SavedQualification[] {
  return [...list].sort(
    (a, b) =>
      TEMPERATURE_ORDER[a.temperature] - TEMPERATURE_ORDER[b.temperature] ||
      b.score - a.score ||
      b.savedAt.localeCompare(a.savedAt),
  );
}

export function countByTemperature(list: SavedQualification[]): Record<Temperature, number> & { total: number } {
  const counts = { quente: 0, morno: 0, frio: 0, total: list.length };
  for (const q of list) counts[q.temperature] += 1;
  return counts;
}

function isSaved(value: unknown): value is SavedQualification {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "string" &&
    typeof v.leadName === "string" &&
    typeof v.score === "number" &&
    (v.temperature === "quente" || v.temperature === "morno" || v.temperature === "frio") &&
    typeof v.savedAt === "string" &&
    typeof v.input === "object" &&
    v.input !== null
  );
}

/** Lê o JSON do localStorage sem quebrar: dado corrompido vira lista vazia e itens inválidos são descartados. */
export function parseSaved(raw: string | null): SavedQualification[] | null {
  if (raw === null) return null;
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.filter(isSaved).map((q) => ({ ...q, company: q.company ?? "", email: q.email ?? "", notes: q.notes ?? "" }));
  } catch {
    return [];
  }
}

export function serializeSaved(list: SavedQualification[]): string {
  return JSON.stringify(list);
}
