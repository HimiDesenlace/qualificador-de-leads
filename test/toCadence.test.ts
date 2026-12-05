import { describe, expect, it } from "vitest";
import { parseHandoffHash, validateLeadParaCadencia } from "kit-ui-portfolio";
import { cadenceLink } from "../src/lib/toCadence.ts";

const from = "https://himidesenlace.github.io/qualificador-de-leads/";

describe("enviar o lead qualificado para a cadência", () => {
  it("abre a cadência com o lead no link", () => {
    const url = new URL(cadenceLink({ nome: "Lead Exemplo", empresa: "Loja Demo", interesse: "Consultoria de importação", temperatura: "quente", pontuacao: 84 }, from)!);
    expect(url.origin + url.pathname).toBe("https://himidesenlace.github.io/cadencia-de-prospeccao/");
    const r = parseHandoffHash(url.hash, { para: "cadencia-de-prospeccao", tipo: "lead" }, validateLeadParaCadencia);
    expect(r?.ok && r.envelope).toMatchObject({ de: "qualificador-de-leads", dados: { nome: "Lead Exemplo", temperatura: "quente", pontuacao: 84 } });
  });

  it("sem nome não gera link", () => {
    expect(cadenceLink({ nome: "  ", empresa: "", interesse: "", temperatura: "frio", pontuacao: null }, from)).toBeNull();
  });
});
