import { describe, expect, it } from "vitest";
import { MAX_SCORE, qualify, temperatureFor, type QualificationInput } from "../src/lib/qualify.ts";

const best: QualificationInput = {
  importExperience: "ja_importa",
  hasCnpj: true,
  interest: "consultoria",
  startWindow: "ate_30_dias",
  talkedToSupplier: true,
};

const worst: QualificationInput = {
  importExperience: "nunca_importou",
  hasCnpj: false,
  interest: "pesquisando",
  startWindow: "sem_prazo",
  talkedToSupplier: false,
};

describe("qualify", () => {
  it("a soma máxima dos critérios é 100", () => {
    expect(MAX_SCORE).toBe(100);
    expect(qualify(best).score).toBe(100);
  });

  it("lead com tudo a favor é quente e o próximo passo é agendar reunião", () => {
    const r = qualify(best);
    expect(r.temperature).toBe("quente");
    expect(r.nextStep.action).toBe("agendar_reuniao");
    expect(r.nextStep.description).toContain("consultor");
  });

  it("lead quente da Canton Fair recebe próximo passo específico da imersão", () => {
    const r = qualify({ ...best, interest: "canton_fair" });
    expect(r.score).toBe(95);
    expect(r.temperature).toBe("quente");
    expect(r.nextStep.description).toContain("Canton Fair");
  });

  it("lead com tudo contra é frio e não deve ser priorizado", () => {
    const r = qualify(worst);
    expect(r.score).toBe(10);
    expect(r.temperature).toBe("frio");
    expect(r.nextStep.action).toBe("nao_priorizar");
    expect(r.reason).toContain("Pesou contra");
  });

  it("caso intermediário calculado à mão vira morno e nutrir", () => {
    // 15 (já tentou) + 20 (CNPJ) + 5 (pesquisando) + 12 (1 a 3 meses) + 0 (sem fornecedor) = 52
    const r = qualify({
      importExperience: "ja_tentou",
      hasCnpj: true,
      interest: "pesquisando",
      startWindow: "1_a_3_meses",
      talkedToSupplier: false,
    });
    expect(r.score).toBe(52);
    expect(r.temperature).toBe("morno");
    expect(r.nextStep.action).toBe("nutrir");
    expect(r.nextStep.description).toContain("fornecedor");
  });

  it("trava: sem prazo definido nunca é quente, mesmo com pontuação alta", () => {
    const r = qualify({ ...best, startWindow: "sem_prazo" });
    expect(r.score).toBe(80);
    expect(r.temperature).toBe("morno");
    expect(r.capped).toBe(true);
    expect(r.reason).toContain("sem prazo");
  });

  it("a pontuação é a soma dos pontos de cada critério", () => {
    const r = qualify({ ...worst, hasCnpj: true, talkedToSupplier: true });
    expect(r.score).toBe(r.criteria.reduce((s, c) => s + c.points, 0));
    expect(r.criteria).toHaveLength(5);
  });

  it("nenhum critério passa do próprio máximo", () => {
    for (const c of qualify(best).criteria) expect(c.points).toBeLessThanOrEqual(c.max);
  });
});

describe("temperatureFor (limites das faixas)", () => {
  it.each([
    [100, "quente"],
    [70, "quente"],
    [69, "morno"],
    [40, "morno"],
    [39, "frio"],
    [0, "frio"],
  ] as const)("%i pontos = %s", (score, expected) => {
    expect(temperatureFor(score)).toBe(expected);
  });
});
