# 0001 — Pesos da BANT como dados

Registrada em 05/12/2026 · Situação: aceita

## Contexto

A pontuação precisa ser explicável para o SDR e para quem avalia o projeto. Se o texto da tela e a conta ficassem em lugares diferentes, logo divergiriam.

## Decisão

- Cada opção de resposta carrega o próprio rótulo e os pontos.
- A tela "Como os pesos funcionam" lê os mesmos dados que a função `qualify` usa.
- Os limites das faixas (39/40, 69/70) têm testes específicos.

## Alternativas consideradas

- `if` espalhado por componente: difícil de auditar e de testar.

## Consequências

- Mudar um peso é mudar um número num arquivo, e os testes mostram o efeito.
