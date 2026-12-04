import { describe, expect, it } from "vitest";
import {
  addQualification,
  countByTemperature,
  filterByTemperature,
  parseSaved,
  removeQualification,
  serializeSaved,
  sortForReview,
  type SavedQualification,
} from "../src/lib/savedList.ts";

function item(id: string, temperature: SavedQualification["temperature"], score: number, savedAt = "2026-12-01T10:00:00.000Z"): SavedQualification {
  return {
    id,
    leadName: `Lead Exemplo ${id}`,
    company: "",
    email: `${id}@empresa.example`,
    notes: "",
    input: { importExperience: "ja_importa", hasCnpj: true, interest: "consultoria", startWindow: "ate_30_dias", talkedToSupplier: true },
    score,
    temperature,
    savedAt,
  };
}

describe("lista de qualificações", () => {
  it("adiciona no topo sem alterar a lista original", () => {
    const original = [item("a", "frio", 10)];
    const next = addQualification(original, item("b", "quente", 90));
    expect(next.map((q) => q.id)).toEqual(["b", "a"]);
    expect(original).toHaveLength(1);
  });

  it("salvar o mesmo id substitui em vez de duplicar", () => {
    const list = addQualification([item("a", "frio", 10)], item("a", "morno", 50));
    expect(list).toHaveLength(1);
    expect(list[0]?.temperature).toBe("morno");
  });

  it("remove pelo id", () => {
    expect(removeQualification([item("a", "frio", 10), item("b", "morno", 50)], "a").map((q) => q.id)).toEqual(["b"]);
  });

  it("filtra e conta por temperatura", () => {
    const list = [item("a", "frio", 10), item("b", "quente", 90), item("c", "quente", 75)];
    expect(filterByTemperature(list, "quente")).toHaveLength(2);
    expect(filterByTemperature(list, "todos")).toHaveLength(3);
    expect(countByTemperature(list)).toEqual({ quente: 2, morno: 0, frio: 1, total: 3 });
  });

  it("ordena para revisão: quente primeiro, depois maior pontuação, depois mais recente", () => {
    const list = [
      item("frio", "frio", 30),
      item("morno", "morno", 50),
      item("q-antigo", "quente", 80, "2026-11-01T10:00:00.000Z"),
      item("q-novo", "quente", 80, "2026-12-01T10:00:00.000Z"),
      item("q-alto", "quente", 95),
    ];
    expect(sortForReview(list).map((q) => q.id)).toEqual(["q-alto", "q-novo", "q-antigo", "morno", "frio"]);
  });
});

describe("leitura do localStorage", () => {
  it("sem nada salvo devolve null (para a tela carregar o exemplo)", () => {
    expect(parseSaved(null)).toBeNull();
  });

  it("JSON corrompido vira lista vazia em vez de quebrar a tela", () => {
    expect(parseSaved("{isso não é json")).toEqual([]);
    expect(parseSaved('{"a":1}')).toEqual([]);
  });

  it("descarta itens inválidos e mantém os válidos", () => {
    const raw = JSON.stringify([item("a", "quente", 90), { id: 1 }, { ...item("b", "frio", 5), temperature: "gelado" }]);
    expect(parseSaved(raw)?.map((q) => q.id)).toEqual(["a"]);
  });

  it("ida e volta pelo JSON preserva os dados", () => {
    const list = [item("a", "quente", 90), item("b", "morno", 45)];
    expect(parseSaved(serializeSaved(list))).toEqual(list);
  });
});
