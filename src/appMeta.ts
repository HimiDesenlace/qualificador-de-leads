/** Dicas de primeiro uso e atalhos específicos das telas. */
import type { TourStep } from "./ui/tour.ts";
import type { ShortcutHelp } from "./ui/ShortcutsDialog.tsx";

export const TOUR_STEPS: TourStep[] = [
  { target: ".mode-toggle", title: "Dois modos", body: "Simplificado: cinco perguntas para a triagem rápida. Completo: BANT com radar, travas, prontidão e roteiro. A escolha fica salva." },
  { target: ".pillar-set, .card", title: "Responda durante a conversa", body: "Cada resposta mostra quantos pontos vale. O resultado muda na hora, sem precisar salvar." },
  { target: ".result", title: "Temperatura e próximo passo", body: "Quente, morno ou frio, com o motivo, as travas aplicadas e o que perguntar na próxima conversa." },
  { target: ".saved", title: "Histórico e backup", body: "Salve a qualificação, filtre o histórico, exporte CSV ou faça backup em JSON. Tudo fica só neste navegador." },
  { target: ".ui-theme-toggle", title: "Tema e atalhos", body: "Troque para o tema escuro aqui (ou tecla T). A tecla ? mostra todos os atalhos." },
];

export const VIEW_SHORTCUTS: ShortcutHelp[] = [
  { key: "s", label: "Salvar a qualificação atual" },
  { key: "/", label: "Buscar no histórico (modo completo)" },
];
