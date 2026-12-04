import { qualifyFull, type FullInput } from "./lib/bant.ts";
import type { FullRecord } from "./lib/history.ts";

/** Leads FICTÍCIOS do histórico completo, só para a primeira visita não abrir vazia. */
function rec(id: string, leadName: string, company: string, input: FullInput, notes: string, daysAgo: number): FullRecord {
  const r = qualifyFull(input);
  return {
    id, leadName, company, email: `${id}@empresa.example`, notes, input, total: r.total, temperature: r.temperature,
    pillars: { budget: r.pillars.budget.points, authority: r.pillars.authority.points, need: r.pillars.need.points, timeline: r.pillars.timeline.points },
    readiness: r.readiness, savedAt: new Date(Date.now() - daysAgo * 86_400_000).toISOString(),
  };
}

const base: FullInput = {
  ticket: "10k_50k", reserved: "parcial", knowsTotalCost: false, role: "decisor", otherDeciders: "sozinho",
  interest: "consultoria", product: "produto_definido", volume: "carga_fracionada", startWindow: "1_a_3_meses", hasTrigger: false,
  importExperience: "ja_tentou", hasCnpj: true, radar: "limitada", talkedToSupplier: true, channel: "anuncio", objections: [],
};

export const DEMO_HISTORY: FullRecord[] = [
  rec("full-a", "Lead Exemplo A", "Comercial Exemplo Ltda.", { ...base, ticket: "50k_150k", reserved: "sim", knowsTotalCost: true, product: "ncm_definida", volume: "conteiner_cheio", startWindow: "ate_30_dias", hasTrigger: true, importExperience: "ja_importa", radar: "ilimitada", channel: "indicacao" }, "Troca de fornecedor de embalagens.", 1),
  rec("full-b", "Lead Exemplo B", "Loja Fictícia ME", { ...base, interest: "canton_fair", hasTrigger: true, objections: ["preco_consultoria"] }, "Quer ir à próxima Canton Fair.", 2),
  rec("full-c", "Lead Exemplo C", "", { ...base, ticket: "nao_sabe", reserved: "nao", role: "pesquisador", otherDeciders: "precisa_convencer", interest: "pesquisando", product: "escolhendo", volume: "amostras", startWindow: "sem_prazo", importExperience: "nunca_importou", hasCnpj: false, radar: "nao_tem", talkedToSupplier: false, objections: ["medo_burocracia", "sem_caixa"] }, "Veio pelo anúncio.", 3),
  rec("full-d", "Lead Exemplo D", "Distribuidora Exemplo", { ...base, role: "influenciador", otherDeciders: "precisa_convencer", channel: "evento", objections: ["falar_socio"] }, "", 4),
  rec("full-e", "Lead Exemplo E", "Atacado Exemplo", { ...base, channel: "outbound", radar: "em_andamento", objections: ["cambio"] }, "", 6),
];

export const DEMO_FULL_FORM: { leadName: string; company: string; email: string; notes: string; input: FullInput } = {
  leadName: "Lead Exemplo F",
  company: "Importadora Fictícia Ltda.",
  email: "contato@importadora.example",
  notes: "Quer importar utensílios de cozinha.",
  input: { ...base, ticket: "ate_10k", reserved: "sim", role: "decisor", otherDeciders: "socio_participa", interest: "consultoria", product: "produto_definido", volume: "carga_fracionada", startWindow: "1_a_3_meses", hasTrigger: true, radar: "nao_tem", objections: ["cambio"] },
};
