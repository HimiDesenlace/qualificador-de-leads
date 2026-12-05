import type { LeadParaCadencia } from "kit-ui-portfolio";
import { cadenceLink } from "../lib/toCadence.ts";

/** Botão "Enviar para cadência": abre a Cadência de Prospecção com o lead pronto para inscrever. */
export function SendToCadence(lead: LeadParaCadencia) {
  const href = cadenceLink(lead);
  return href ? (
    <a className="btn send-cadence" href={href} target="_blank" rel="noopener" data-testid="enviar-cadencia">
      Enviar para cadência →
    </a>
  ) : (
    <button type="button" className="btn send-cadence" disabled title="Informe o nome do lead para enviar">
      Enviar para cadência →
    </button>
  );
}
