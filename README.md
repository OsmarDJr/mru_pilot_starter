# MRU – Assistente de Estudos Práticos (protótipo conversacional)

Este repositório contém um **site estático** pronto para publicar no **Vercel** ou **GitHub Pages**. Ele executa um fluxo conversacional mínimo para o experimento de **MRU**, com diagnóstico, coleta de tempos, cálculo de velocidade, ajuste linear (MQO) e exportação de resultados em JSON.

## Como usar localmente
1. Baixe o ZIP e extraia.
2. Abra `index.html` no navegador.
3. Responda no chat conforme as instruções.

## Publicar para os seus alunos

### Opção A — GitHub Pages
1. Crie um repositório no GitHub com estes 3 arquivos (`index.html`, `style.css`, `app.js`).
2. No repositório, `Settings → Pages → Source: Deploy from a branch`; escolha a branch (ex.: main) e pasta root.
3. A URL pública aparecerá em poucos instantes.

### Opção B — Vercel (também estático)
1. No Vercel, **New Project → Import Git Repo** (o repo com os 3 arquivos).
2. Framework: **Other**. Build command: (vazio). Output: (root).
3. Deploy → URL `https://SEU-PROJ.vercel.app`.

## Exportação de resultados
- O botão **Exportar JSON** gera `mru_resultados.json` com: diagnóstico, tabela de coleta, velocidades e ajuste.
- (Opcional) Envie esse JSON no seu LMS. Também dá para integrar com Google Apps Script quando quiser avançar.

## Personalização rápida
- Em `app.js`, altere `cfg.posicoes_m` e `cfg.tolerancia_percent`.
- Para preencher o nome do aluno pela URL: `?aluno=Fulano` e inclua o campo no JSON no trecho do botão.
