# 0002 — Trava de classificação separada da pontuação

Registrada em 05/12/2026 · Situação: aceita

## Contexto

Um lead pode somar muitos pontos e ainda assim não estar pronto (ex.: quem decide não participa). Esconder isso na pontuação deixaria o número desonesto.

## Decisão

- A pontuação continua a soma real; uma trava pode rebaixar a temperatura final (ex.: quente → morno).
- O resultado informa que a trava foi aplicada e por quê.

## Alternativas consideradas

- Descontar pontos: o número deixaria de refletir as respostas.

## Consequências

- O SDR vê os dois fatos: quanto o lead pontuou e o que impede avançar.
