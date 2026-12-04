import { describe, expect, it } from "vitest";
import { qualifyFull, radarPoints, readinessOf, scorePillars, PILLAR_MAX, type FullInput } from "../src/lib/bant.ts";

const best: FullInput = {
  ticket: "acima_150k", reserved: "sim", knowsTotalCost: true,
  role: "decisor", otherDeciders: "sozinho",
  interest: "consultoria", product: "ncm_definida", volume: "conteiner_cheio",
  startWindow: "ate_30_dias", hasTrigger: true,
  importExperience: "ja_importa", hasCnpj: true, radar: "ilimitada", talkedToSupplier: true,
  channel: "indicacao", objections: [],
};

const worst: FullInput = {
  ticket: "nao_sabe", reserved: "nao", knowsTotalCost: false,
  role: "pesquisador", otherDeciders: "precisa_convencer",
  interest: "pesquisando", product: "escolhendo", volume: "amostras",
  startWindow: "sem_prazo", hasTrigger: false,
  importExperience: "nunca_importou", hasCnpj: false, radar: "nao_tem", talkedToSupplier: false,
  channel: "anuncio", objections: ["sem_caixa", "falar_socio"],
};

describe("BANT: pilares", () => {
  it("cada pilar vale no máximo 25 e o total máximo é 100", () => {
    const p = scorePillars(best);
    for (const s of Object.values(p)) {
      expect(s.max).toBe(PILLAR_MAX);
      expect(s.points).toBe(25);
      expect(s.hit).toBe(true);
    }
    expect(qualifyFull(best).total).toBe(100);
  });

  it("pilar é batido a partir de 60% (15 de 25)", () => {
    // Authority: influenciador 8 + sócio participa 7 = 15 → batido; pesquisador 3 + sócio 7 = 10 → não
    expect(scorePillars({ ...best, role: "influenciador", otherDeciders: "socio_participa" }).authority).toMatchObject({ points: 15, hit: true });
    expect(scorePillars({ ...best, role: "pesquisador", otherDeciders: "socio_participa" }).authority).toMatchObject({ points: 10, hit: false });
  });

  it("caso calculado à mão", () => {
    // B: 10-50k 8 + parcial 4 + não estimou 0 = 12 · A: decisor 15 + sócio 7 = 22
    // N: canton 8 + produto sem NCM 5 + fracionada 5 = 18 · T: 1-3 meses 10 + gatilho 10 = 20 → 72
    const r = qualifyFull({ ...best, ticket: "10k_50k", reserved: "parcial", knowsTotalCost: false, otherDeciders: "socio_participa", interest: "canton_fair", product: "produto_definido", volume: "carga_fracionada", startWindow: "1_a_3_meses" });
    expect([r.pillars.budget.points, r.pillars.authority.points, r.pillars.need.points, r.pillars.timeline.points]).toEqual([12, 22, 18, 20]);
    expect(r.total).toBe(72);
    expect(r.temperature).toBe("quente");
    expect(r.pillarsHit).toBe(3);
    expect(r.nextStep.description).toContain("feira");
  });
});

describe("BANT: classificação e travas", () => {
  it("tudo contra é frio, com próximo passo de não priorizar", () => {
    const r = qualifyFull(worst);
    expect(r.temperature).toBe("frio");
    expect(r.pillarsHit).toBe(0);
    expect(r.nextStep.title).toBe("Não priorizar agora");
  });

  it("sem falar com quem decide, lead de pontuação alta fica morno", () => {
    const r = qualifyFull({ ...best, role: "pesquisador", otherDeciders: "precisa_convencer" });
    expect(r.total).toBe(80);
    expect(r.temperature).toBe("morno");
    expect(r.locks[0]).toContain("quem decide");
    expect(r.reason).toContain("trava");
  });

  it("sem prazo também trava em morno", () => {
    const r = qualifyFull({ ...best, startWindow: "sem_prazo" });
    expect(r.total).toBe(85);
    expect(r.temperature).toBe("morno");
  });

  it("morno aponta o pilar mais fraco no próximo passo", () => {
    const r = qualifyFull({ ...best, ticket: "nao_sabe", reserved: "nao", knowsTotalCost: false, startWindow: "sem_prazo" });
    expect(r.temperature).toBe("morno");
    expect(r.nextStep.description).toContain("Budget");
  });
});

describe("prontidão operacional e roteiro", () => {
  it("prontidão vai de 0 a 100 e lista o que falta", () => {
    expect(readinessOf(best)).toEqual({ score: 100, gaps: [] });
    const w = readinessOf(worst);
    expect(w.score).toBe(0);
    expect(w.gaps).toContain("sem habilitação no Siscomex (Radar)");
  });

  it("lead quente sem Radar leva o assunto para a reunião", () => {
    const r = qualifyFull({ ...best, radar: "nao_tem" });
    expect(r.temperature).toBe("quente");
    expect(r.nextStep.description).toContain("Radar");
  });

  it("roteiro só pergunta sobre o que falta", () => {
    expect(qualifyFull(best).script).toEqual([]);
    const topics = qualifyFull(worst).script.map((s) => s.topic);
    expect(topics).toEqual(["Budget", "Authority", "Need", "Timeline", "Prontidão operacional", "Objeções levantadas"]);
  });

  it("objeções entram no roteiro com a sugestão de tratamento", () => {
    const obj = qualifyFull(worst).script.find((s) => s.topic === "Objeções levantadas")!;
    expect(obj.questions).toHaveLength(2);
    expect(obj.questions[1]).toContain("sócio");
  });
});

describe("radarPoints", () => {
  it("valor máximo no topo fica no raio; zero fica no centro", () => {
    const [top, right, bottom, left] = radarPoints([25, 25, 0, 25], 25, 100, 120);
    expect(top).toEqual([120, 20]);
    expect(right).toEqual([220, 120]);
    expect(bottom).toEqual([120, 120]);
    expect(left).toEqual([20, 120]);
  });

  it("limita valores fora da faixa", () => {
    expect(radarPoints([50, -5, 0, 0], 25, 100, 120)[0]).toEqual([120, 20]);
    expect(radarPoints([50, -5, 0, 0], 25, 100, 120)[1]).toEqual([120, 120]);
  });
});
