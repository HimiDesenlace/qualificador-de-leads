import { describe, expect, it } from "vitest";
import { EMPTY_FILTER, byChannel, filterHistory, historyToCsv, parseHistory, type FullRecord } from "../src/lib/history.ts";
import type { FullInput } from "../src/lib/bant.ts";

const input: FullInput = {
  ticket: "10k_50k", reserved: "sim", knowsTotalCost: true, role: "decisor", otherDeciders: "sozinho",
  interest: "consultoria", product: "ncm_definida", volume: "conteiner_cheio", startWindow: "ate_30_dias", hasTrigger: true,
  importExperience: "ja_importa", hasCnpj: true, radar: "limitada", talkedToSupplier: true, channel: "indicacao", objections: ["cambio"],
};

function rec(id: string, over: Partial<FullRecord> = {}, inputOver: Partial<FullInput> = {}): FullRecord {
  return {
    id, leadName: `Lead Exemplo ${id}`, company: "Empresa Exemplo", email: `${id}@empresa.example`, notes: "",
    input: { ...input, ...inputOver }, total: 80, temperature: "quente",
    pillars: { budget: 20, authority: 25, need: 20, timeline: 15 }, readiness: 95, savedAt: `2026-12-0${id.length}T10:00:00.000Z`, ...over,
  };
}

describe("histórico completo", () => {
  const list = [
    rec("a"),
    rec("bb", { temperature: "frio", total: 30, pillars: { budget: 5, authority: 10, need: 8, timeline: 7 } }, { channel: "anuncio", interest: "pesquisando" }),
    rec("ccc", { temperature: "morno", total: 55, notes: "Quer importar utensílios" }, { channel: "anuncio" }),
  ];

  it("sem filtro devolve tudo, mais recente primeiro", () => {
    expect(filterHistory(list, EMPTY_FILTER).map((r) => r.id)).toEqual(["ccc", "bb", "a"]);
  });

  it("filtra por temperatura, canal, interesse e pilar não batido", () => {
    expect(filterHistory(list, { ...EMPTY_FILTER, temperature: "frio" }).map((r) => r.id)).toEqual(["bb"]);
    expect(filterHistory(list, { ...EMPTY_FILTER, channel: "anuncio" })).toHaveLength(2);
    expect(filterHistory(list, { ...EMPTY_FILTER, interest: "pesquisando" }).map((r) => r.id)).toEqual(["bb"]);
    expect(filterHistory(list, { ...EMPTY_FILTER, missingPillar: "budget" }).map((r) => r.id)).toEqual(["bb"]);
  });

  it("busca ignora acentos e maiúsculas", () => {
    expect(filterHistory(list, { ...EMPTY_FILTER, search: "UTENSILIOS" }).map((r) => r.id)).toEqual(["ccc"]);
  });

  it("agrupa por canal com quantos quentes vieram de cada um", () => {
    expect(byChannel(list)).toEqual([
      { channel: "anuncio", total: 2, quentes: 0 },
      { channel: "indicacao", total: 1, quentes: 1 },
    ]);
  });

  it("exporta CSV com cabeçalho, uma linha por lead e rótulos em português", () => {
    const csv = historyToCsv(list);
    const lines = csv.replace("\uFEFF", "").split("\r\n");
    expect(lines).toHaveLength(4);
    expect(lines[0]).toContain("Total BANT");
    expect(lines[1]).toContain("Indicação");
    expect(lines[1]).toContain("Medo do câmbio");
  });

  it("lê o localStorage com segurança", () => {
    expect(parseHistory(null)).toBeNull();
    expect(parseHistory("x")).toEqual([]);
    expect(parseHistory(JSON.stringify([list[0], { id: "x" }]))?.map((r) => r.id)).toEqual(["a"]);
  });
});
