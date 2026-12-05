# Qualificador de Leads — consultoria de importação

<!-- badges:inicio -->
[![CI](https://github.com/HimiDesenlace/qualificador-de-leads/actions/workflows/ci.yml/badge.svg)](https://github.com/HimiDesenlace/qualificador-de-leads/actions/workflows/ci.yml)
![Cobertura de linhas da lógica: 95%](https://img.shields.io/badge/cobertura-95%25-brightgreen)
[![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-blue)](LICENSE)
[![Testar online](https://img.shields.io/badge/testar-online-2f5bea)](https://himidesenlace.github.io/qualificador-de-leads/)
<!-- badges:fim -->

Formulário de qualificação para a primeira conversa com um lead de **consultoria de importação** ou da **Imersão Canton Fair**. O app classifica o lead como **quente, morno ou frio**, explica o motivo e sugere o próximo passo do SDR. Tem **dois modos**, escolhidos no alternador do topo (a escolha fica salva no navegador):

- **Simplificado**: cinco perguntas e uma pontuação de 0 a 100, para a triagem rápida.
- **Completo** (padrão): BANT completo, perguntas extras, radar por pilar, roteiro do que falta perguntar e histórico com filtros e exportação CSV.

![Modo completo: formulário por pilar BANT à esquerda e, à direita, a temperatura, o radar dos quatro pilares, a prontidão operacional, o próximo passo e o roteiro de perguntas](docs/screenshot.png)

<details>
<summary>Modo simplificado</summary>

![Modo simplificado: cinco perguntas à esquerda, resultado com pontos por critério à direita e a lista de qualificações salvas embaixo](docs/screenshot-simplificado.png)

</details>

<details>
<summary>Tema escuro</summary>

![Modo completo no tema escuro](docs/screenshot-escuro.png)

</details>

> ⚠️ **Critério didático.** Os pesos e as faixas foram definidos por mim, como exercício de estudo a partir da rotina de SDR. **Não é um método oficial** de qualificação e não é o processo de nenhuma empresa. O modo completo usa a estrutura conhecida do BANT (Budget, Authority, Need, Timeline), mas os pesos, as faixas e as travas são meus. Todos os leads da demonstração são fictícios.

## O problema

Trabalho como SDR numa consultoria de importação. Depois da primeira conversa, a pergunta é sempre a mesma: **esse lead vale uma reunião agora?** Sem um critério escrito, a decisão muda conforme o dia e fica difícil explicar por que um lead foi para o consultor e outro não. Quis transformar as perguntas que eu já faço numa regra explícita, com pesos visíveis e testada.

## Modo simplificado: critérios

| Critério | Resposta | Pontos |
| --- | --- | --- |
| Experiência com importação | Já importa / já tentou ou fez compras pequenas / nunca importou | 25 / 15 / 5 |
| Tem empresa com CNPJ | Sim / não | 20 / 0 |
| Interesse principal | Consultoria de importação / Imersão Canton Fair / ainda pesquisando | 25 / 20 / 5 |
| Prazo para começar | Até 30 dias / 1 a 3 meses / mais de 3 meses / sem prazo | 20 / 12 / 5 / 0 |
| Já falou com fornecedor | Sim / não | 10 / 0 |

- **Quente**: 70 pontos ou mais → **agendar reunião** (com o consultor, ou a conversa sobre a Imersão Canton Fair).
- **Morno**: 40 a 69 → **nutrir**: enviar conteúdo e retomar em até 7 dias, entendendo o que falta (CNPJ, prazo, fornecedor).
- **Frio**: abaixo de 40 → **não priorizar agora**: registrar e reavaliar em 30 dias.
- **Trava**: lead **sem prazo definido nunca é quente** (fica no máximo morno), porque sem data não há reunião urgente para marcar.

Os mesmos critérios estão documentados no topo de [`src/lib/qualify.ts`](src/lib/qualify.ts).

## Modo completo: BANT com pesos explicados

Cada pilar vale **25 pontos** (total 100). Um pilar conta como **batido** com 60% (15 pontos).

| Pilar | Pergunta | Respostas e pontos |
| --- | --- | --- |
| **B**udget | Ticket estimado do primeiro lote | não sabe 2 · até US$ 10 mil 4 · 10–50 mil 8 · 50–150 mil 12 · acima de 150 mil 14 |
| | Tem verba separada? | sim 8 · em parte 4 · não 0 |
| | Já estimou o custo total (frete + tributos)? | sim 3 · não 0 |
| **A**uthority | Papel de quem está falando | dono/sócio que decide 15 · gerente que influencia 8 · pesquisando para alguém 3 |
| | Outros decisores | decide sozinho 10 · sócio participa da conversa 7 · precisa convencer quem não participa 2 |
| **N**eed | Interesse principal | consultoria 10 · Imersão Canton Fair 8 · ainda pesquisando 2 |
| | Produto e NCM | produto e NCM definidos 8 · produto definido, sem NCM 5 · ainda escolhendo 1 |
| | Volume esperado | contêiner cheio 7 · carga fracionada 5 · amostras/lote pequeno 2 |
| **T**imeline | Prazo para começar | até 30 dias 15 · 1 a 3 meses 10 · mais de 3 meses 4 · sem prazo 0 |
| | Tem um gatilho com data (feira, estação, fim de estoque)? | sim 10 · não 0 |

- Faixas iguais às do simplificado: **quente ≥ 70**, **morno ≥ 40**, frio abaixo disso.
- **Travas** (lead fica no máximo morno): Authority abaixo de 8 pontos (ainda não falei com quem decide) ou **sem prazo**.
- **Prontidão operacional** (0 a 100, **fora** da nota BANT): experiência com importação, CNPJ, habilitação no Siscomex (o "Radar": ilimitada, limitada, em andamento ou não tem) e contato com fornecedor. Ela não muda a temperatura, mas entra no próximo passo e no roteiro, porque um lead quente sem habilitação precisa ouvir isso na reunião.
- **Canal de origem** e **objeções** (achou caro, quer fazer sozinho, medo da burocracia, medo do câmbio, sem caixa agora, precisa falar com o sócio, não é o momento) não pontuam: alimentam o roteiro e os filtros do histórico. Cada objeção vem com uma sugestão de como tratar.

O que o modo completo mostra:

- Formulário dividido por pilar, com os pontos de cada resposta à vista
- Resultado em tempo real: temperatura, nota, **radar dos quatro pilares** e barras por pilar com a linha dos 60%
- Travas aplicadas, prontidão operacional e o que falta nela
- **Roteiro para a próxima conversa**: as perguntas que faltam, agrupadas pelo pilar mais fraco, mais o tratamento das objeções levantadas
- Bloco "Como os pesos funcionam", aberto na tela
- **Histórico** com filtros por temperatura, canal, interesse, pilar que faltou e busca sem acento; resumo por canal; **exportação CSV** (separador `;`, abre direto no Excel em português)
- Histórico salvo separado do modo simplificado (`localStorage`), com leads fictícios na primeira visita

## Funcionalidades do modo simplificado

- Perguntas em "pílulas" que mostram quantos pontos cada resposta vale
- Resultado em tempo real: temperatura, pontuação de 0 a 100, régua das faixas e pontos por critério
- Motivo da classificação em uma frase e próximo passo sugerido
- Lista de qualificações salvas no navegador (localStorage), com filtro por temperatura, ordem de revisão (quentes primeiro) e botões para revisar ou remover
- Na primeira visita, a lista vem com leads fictícios ("Lead Exemplo A, B…") para demonstrar

## Interface e acessibilidade

- Mesma barra e identidade visual dos outros apps do portfólio: tokens de cor, tipografia, espaçamento e sombras compartilhados, com a cor de destaque de cada app
- Tema claro/escuro no botão da barra (atalho **T**), salvo no navegador e respeitando o tema do sistema na primeira visita
- Atalhos de teclado (lista completa no botão **?**): **M** alterna Simplificado/Completo, **T** troca o tema
- Dicas de primeiro uso (tour curto que aparece só na primeira visita e pode ser revisto na ajuda)
- Avisos (toasts) ao salvar, copiar e exportar, anunciados para leitores de tela; foco visível, rótulos nos campos, link "pular para o conteúdo" e animações desligadas com *prefers-reduced-motion*
- Backup e restauração do histórico em JSON (o arquivo é validado antes de substituir qualquer coisa)
- Atalhos **S** salva a qualificação e **/** vai para a busca do histórico


<!-- qualidade:inicio -->
## Demonstração

**[▶ Testar online](https://himidesenlace.github.io/qualificador-de-leads/)** · funciona no celular e pode ser instalado como app.

![Qualificando um lead no modo simplificado e salvando na lista](docs/demo.gif)

## Integração com os outros apps

**Enviar para cadência** abre a [cadência de prospecção](https://himidesenlace.github.io/cadencia-de-prospeccao/) com nome, empresa, interesse, temperatura e pontuação no link (`#importar=`, envelope versionado e validado). Lá, o lead quente vai para a cadência inbound, o morno para outbound e o frio para reativação, sempre depois de confirmar. Nenhum dado de contato vai no link.

## Novidades técnicas

- **Instalável (PWA)**: no celular ou no Chrome, "Instalar app"/"Adicionar à tela inicial". Depois da primeira visita funciona offline (service worker gerado pelo `vite-plugin-pwa`).

## Qualidade

| Verificação | Resultado |
| --- | --- |
| Testes de unidade (Vitest) | 47 passando · cobertura de linhas da lógica: 95% (mínimo exigido no CI: 85%) |
| Testes E2E (Playwright, build de produção) | 4 no desktop + 1 no celular (Pixel 7): qualificação de um lead quente salva e mantida após recarregar, envio para a cadência com o envelope conferido, modo completo e atalhos de teclado |
| Lighthouse (desktop, exigido no CI) | Performance 100 · Acessibilidade 100 · Boas práticas 100 · SEO 100 |
| Lighthouse (celular, medido localmente) | Performance 100 · Acessibilidade 100 · Boas práticas 100 · SEO 100 |

Pontuações medidas em 05/12/2026 no build de produção. O workflow de CI roda checagem de tipos, testes com cobertura, build, E2E e o Lighthouse CI (falha se performance < 90 ou acessibilidade < 95) e guarda os relatórios como artefato. O deploy no GitHub Pages é feito pelo GitHub Actions. As decisões de arquitetura estão em [docs/adr](docs/adr/README.md).
<!-- qualidade:fim -->

## Stack

- React 19 + TypeScript, Vite
- Regras em TypeScript puro (`src/lib`), sem dependência do React
- Vitest para testes unitários
- GitHub Actions rodando testes, checagem de tipos e build

## Como rodar

> **Kit de interface:** este app usa o pacote [`kit-ui-portfolio`](https://github.com/HimiDesenlace/kit-ui-portfolio) por `file:../kit-ui-portfolio`. Clone os dois lado a lado antes do `npm install`:
>
> ```bash
> git clone https://github.com/HimiDesenlace/kit-ui-portfolio.git
> git clone https://github.com/HimiDesenlace/qualificador-de-leads.git
> cd kit-ui-portfolio && npm install && cd ../qualificador-de-leads && npm install
> ```
>
> Alternativa sem clonar o kit: `"kit-ui-portfolio": "github:HimiDesenlace/kit-ui-portfolio#v1.0.0"` no `package.json` (o kit tem um script que faz a troca). A escolha está em [docs/adr](docs/adr).

Requisito: Node.js 22.12 ou superior.

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # testes unitários
npm run build && npm run e2e   # testes E2E (Playwright) no build de produção
npm run typecheck  # checagem de tipos
npm run build      # checagem de tipos + build de produção em dist/
```

## Estrutura

```
src/App.tsx               escolhe o modo (simplificado ou completo) e guarda a escolha
src/SimpleView.tsx        tela do modo simplificado
src/FullView.tsx          tela do modo completo
src/lib/qualify.ts        modo simplificado: critérios, pesos, faixas, trava e próximo passo
src/lib/savedList.ts      lista salva do modo simplificado
src/lib/bant.ts           modo completo: pilares BANT, travas, prontidão, objeções, roteiro e pontos do radar
src/lib/history.ts        histórico do modo completo: filtros, resumo por canal, CSV e leitura segura
src/lib/mode.ts           modo de visualização e leitura segura do valor salvo
src/lib/csv.ts            geração de CSV (escape, separador, BOM)
src/components/           grupo de opções, radar em SVG, alternador de modo
src/demo.ts, demoFull.ts  leads fictícios da primeira visita
test/                     testes unitários
```

## Decisões técnicas

- **Pesos como dados, não como `if` espalhado**: cada opção carrega o próprio rótulo e os pontos. A tela mostra exatamente o que a função usa, então não tem como o texto e a conta ficarem diferentes.
- **Função pura `qualify`**: recebe as respostas e devolve pontuação, temperatura, critérios, motivo e próximo passo. Isso facilita testar os limites das faixas (39/40, 69/70).
- **Trava separada da pontuação**: a pontuação continua honesta (80 pontos), mas a classificação final cai para morno. O resultado informa que a trava foi aplicada.
- **localStorage defensivo**: JSON corrompido vira lista vazia e itens inválidos são descartados, em vez de quebrar a tela. "Nada salvo" é diferente de "lista vazia": só no primeiro caso os exemplos aparecem.

## Testes

59 testes unitários. No modo simplificado (23): pontuação máxima de 100, casos quente/morno/frio calculados à mão, a trava do "sem prazo", próximo passo específico da Canton Fair, limites das faixas e as operações da lista salva (inclusive JSON corrompido). No modo completo (19): soma de 25 por pilar, pilar batido com 60%, as duas travas, prontidão fora da nota, roteiro pelo pilar mais fraco, objeções, pontos do radar, filtros do histórico (inclusive busca sem acento), resumo por canal e CSV. Mais 7 do alternador de modo e do gerador de CSV. Mais 10 do kit de interface (tema, atalhos, tour e backup JSON).

## O que aprendi

- Escrever o critério antes do código me obrigou a decidir coisas que eu fazia "no feeling", como o peso do prazo.
- Separar pontuação de classificação deixou a regra da trava fácil de explicar e de testar.
- Validar o que vem do localStorage, porque o usuário (ou eu mesmo, no DevTools) pode deixar lixo lá.

## Próximos passos

- [ ] Opcional: salvar os dados numa conta (Supabase com login), para usar em mais de um aparelho. Hoje tudo fica no navegador, de propósito.
- [ ] Permitir editar os pesos na tela e comparar o resultado
- [ ] Testes de componente com Testing Library
- [ ] Integrar com a [central-de-leads](../central-de-leads) para levar o lead qualificado direto ao pipeline

---

## English summary

**Qualificador de Leads** is a lead-qualification form for an import-consulting SDR with two views. The **full view** (default) runs a complete BANT (25 points per pillar), extra questions (product/HS code, volume, ticket, customs registration, channel, objections), a radar chart, a question script for what is still missing and a filterable history with CSV export. The **simple view** has five questions (import experience, company tax ID, interest in consulting or the Canton Fair immersion trip, start window, supplier contact) produce a 0–100 score, a hot/warm/cold label, the reason and a suggested next step (book a meeting, nurture, deprioritize). Leads with no timeline are capped at "warm". The scoring is a **didactic rule I designed while studying**, not an official method. Qualifications can be saved in localStorage for later review. Built with React + TypeScript (Vite); the rules are pure TypeScript covered by 59 Vitest tests. Both modes share the portfolio's design tokens and app bar, with a light/dark theme, keyboard shortcuts, a first-use tour, toasts and a validated JSON backup of the history.

## Licença

[MIT](LICENSE)
