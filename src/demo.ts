import { qualify, type QualificationInput } from "./lib/qualify.ts";
import type { SavedQualification } from "./lib/savedList.ts";

/** Leads FICTÍCIOS, só para a lista não abrir vazia na primeira visita. */
function demo(id: string, leadName: string, company: string, input: QualificationInput, notes: string, daysAgo: number): SavedQualification {
  const r = qualify(input);
  const savedAt = new Date(Date.now() - daysAgo * 86_400_000).toISOString();
  return { id, leadName, company, email: `${id}@empresa.example`, notes, input, score: r.score, temperature: r.temperature, savedAt };
}

export const DEMO_LIST: SavedQualification[] = [
  demo("lead-exemplo-a", "Lead Exemplo A", "Comercial Exemplo Ltda.", { importExperience: "ja_importa", hasCnpj: true, interest: "consultoria", startWindow: "ate_30_dias", talkedToSupplier: true }, "Quer trocar de fornecedor de embalagens.", 1),
  demo("lead-exemplo-b", "Lead Exemplo B", "Loja Fictícia ME", { importExperience: "ja_tentou", hasCnpj: true, interest: "canton_fair", startWindow: "1_a_3_meses", talkedToSupplier: false }, "Interesse na próxima edição da feira.", 2),
  demo("lead-exemplo-c", "Lead Exemplo C", "", { importExperience: "nunca_importou", hasCnpj: false, interest: "pesquisando", startWindow: "sem_prazo", talkedToSupplier: false }, "Veio por anúncio, ainda entendendo o assunto.", 3),
  demo("lead-exemplo-d", "Lead Exemplo D", "Distribuidora Exemplo", { importExperience: "ja_importa", hasCnpj: true, interest: "pesquisando", startWindow: "mais_de_3_meses", talkedToSupplier: true }, "", 5),
];

export const DEMO_FORM = {
  leadName: "Lead Exemplo E",
  company: "Importadora Fictícia Ltda.",
  email: "contato@importadora.example",
  notes: "Quer importar utensílios de cozinha.",
  input: { importExperience: "ja_tentou", hasCnpj: true, interest: "consultoria", startWindow: "1_a_3_meses", talkedToSupplier: true } as QualificationInput,
};
