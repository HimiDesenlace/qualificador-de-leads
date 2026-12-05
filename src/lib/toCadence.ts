import { buildHandoffHash, createHandoff, suiteAppUrl, validateLeadParaCadencia, type LeadParaCadencia } from "kit-ui-portfolio";

/**
 * Link que abre a Cadência de Prospecção com este lead pronto para inscrever.
 * null quando falta o nome (a cadência não aceita lead sem nome).
 */
export function cadenceLink(lead: LeadParaCadencia, from?: string): string | null {
  const dados = validateLeadParaCadencia(lead);
  if (!dados) return null;
  return suiteAppUrl("cadencia-de-prospeccao", buildHandoffHash(createHandoff("qualificador-de-leads", "cadencia-de-prospeccao", "lead", dados)), from);
}
