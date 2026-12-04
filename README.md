# Qualificador de Leads — consultoria de importação

Formulário de qualificação para a primeira conversa com um lead de **consultoria de importação** ou da **Imersão Canton Fair**. São cinco perguntas; o app soma os pontos, classifica o lead como **quente, morno ou frio**, explica o motivo e sugere o próximo passo do SDR.

![Tela do qualificador com o formulário à esquerda, o resultado à direita e a lista de qualificações salvas embaixo](docs/screenshot.png)

> ⚠️ **Critério didático.** Os pesos e as faixas foram definidos por mim, como exercício de estudo a partir da rotina de SDR. **Não é um método oficial** de qualificação (não é BANT nem GPCT) e não é o processo de nenhuma empresa. Todos os leads da demonstração são fictícios.

## O problema

Trabalho como SDR numa consultoria de importação. Depois da primeira conversa, a pergunta é sempre a mesma: **esse lead vale uma reunião agora?** Sem um critério escrito, a decisão muda conforme o dia e fica difícil explicar por que um lead foi para o consultor e outro não. Quis transformar as perguntas que eu já faço numa regra explícita, com pesos visíveis e testada.

## Critérios (o coração do projeto)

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

## Funcionalidades

- Perguntas em "pílulas" que mostram quantos pontos cada resposta vale
- Resultado em tempo real: temperatura, pontuação de 0 a 100, régua das faixas e pontos por critério
- Motivo da classificação em uma frase e próximo passo sugerido
- Lista de qualificações salvas no navegador (localStorage), com filtro por temperatura, ordem de revisão (quentes primeiro) e botões para revisar ou remover
- Na primeira visita, a lista vem com leads fictícios ("Lead Exemplo A, B…") para demonstrar

## Stack

- React 19 + TypeScript, Vite
- Regras em TypeScript puro (`src/lib`), sem dependência do React
- Vitest para testes unitários
- GitHub Actions rodando testes, checagem de tipos e build

## Como rodar

Requisito: Node.js 22.12 ou superior.

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # testes unitários
npm run typecheck  # checagem de tipos
npm run build      # checagem de tipos + build de produção em dist/
```

## Estrutura

```
src/lib/qualify.ts        critérios, pesos, faixas, trava e próximo passo
src/lib/savedList.ts      lista salva: adicionar, remover, filtrar, ordenar e ler do localStorage com segurança
src/components/           grupo de opções do formulário
src/demo.ts               leads fictícios da primeira visita
test/                     testes unitários
```

## Decisões técnicas

- **Pesos como dados, não como `if` espalhado**: cada opção carrega o próprio rótulo e os pontos. A tela mostra exatamente o que a função usa, então não tem como o texto e a conta ficarem diferentes.
- **Função pura `qualify`**: recebe as respostas e devolve pontuação, temperatura, critérios, motivo e próximo passo. Isso facilita testar os limites das faixas (39/40, 69/70).
- **Trava separada da pontuação**: a pontuação continua honesta (80 pontos), mas a classificação final cai para morno. O resultado informa que a trava foi aplicada.
- **localStorage defensivo**: JSON corrompido vira lista vazia e itens inválidos são descartados, em vez de quebrar a tela. "Nada salvo" é diferente de "lista vazia": só no primeiro caso os exemplos aparecem.

## Testes

23 testes unitários cobrem: pontuação máxima de 100, casos quente/morno/frio calculados à mão, a trava do "sem prazo", próximo passo específico da Canton Fair, limites das faixas e as operações da lista salva (inclusive JSON corrompido).

## O que aprendi

- Escrever o critério antes do código me obrigou a decidir coisas que eu fazia "no feeling", como o peso do prazo.
- Separar pontuação de classificação deixou a regra da trava fácil de explicar e de testar.
- Validar o que vem do localStorage, porque o usuário (ou eu mesmo, no DevTools) pode deixar lixo lá.

## Próximos passos

- [ ] Permitir editar os pesos na tela e comparar o resultado
- [ ] Exportar a lista em CSV para subir no CRM
- [ ] Testes de componente com Testing Library
- [ ] Integrar com a [central-de-leads](../central-de-leads) para levar o lead qualificado direto ao pipeline

---

## English summary

**Qualificador de Leads** is a lead-qualification form for an import-consulting SDR. Five questions (import experience, company tax ID, interest in consulting or the Canton Fair immersion trip, start window, supplier contact) produce a 0–100 score, a hot/warm/cold label, the reason and a suggested next step (book a meeting, nurture, deprioritize). Leads with no timeline are capped at "warm". The scoring is a **didactic rule I designed while studying**, not an official method. Qualifications can be saved in localStorage for later review. Built with React + TypeScript (Vite); the rules are pure TypeScript covered by 23 Vitest tests.

## Licença

[MIT](LICENSE)
