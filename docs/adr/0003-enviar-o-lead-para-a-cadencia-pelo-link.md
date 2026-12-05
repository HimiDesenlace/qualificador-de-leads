# 0003 — Enviar o lead para a cadência pelo link

Registrada em 05/12/2026 · Situação: aceita

## Contexto

Depois de qualificar, o SDR cadastra o mesmo lead no app de cadência. Digitar de novo é retrabalho e fonte de erro.

## Decisão

- O botão "Enviar para cadência" gera `../cadencia-de-prospeccao/#importar=` com nome, empresa, interesse, temperatura e pontuação.
- O envelope é versionado e validado (`LeadParaCadencia` no kit); a cadência só preenche o formulário depois de confirmar.
- Nenhum dado de contato vai no link.

## Alternativas consideradas

- Backend compartilhado entre os apps: resolveria, mas obrigaria login e servidor para um portfólio estático.
- `postMessage` entre abas: exige as duas abas abertas ao mesmo tempo e é mais difícil de testar.
- `localStorage` comum: no GitHub Pages todos os apps têm a mesma origem, mas os dados ficariam sem contrato e sem versão.

## Consequências

- Os dois apps continuam independentes; a ligação é só um link.
- Coberto por teste de unidade (`toCadence`) e E2E nos dois lados.
