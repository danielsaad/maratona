# Retrospectiva 2026 — Maratonas DF

Site estático e autocontido (HTML, CSS e JS puros, sem dependências externas) com a retrospectiva dos 7 eventos de 2026 registrados em `competicoes-anteriores`.

## Estrutura

- `index.html` — apresentação em 16 slides (capa, números, 2026 em eventos, gráficos, resultados dos 7 eventos, Maratona SBC 2026 em 2 partes, coordenação local, autores de problemas e boas festas)
- `styles.css` — layout responsivo com tema escuro, balões animados e suporte a impressão/PDF
- `script.js` — navegação por clique, teclado (`←`/`→`, `Espaço`, `Home`/`End`), toque (swipe) e gráficos animados
- `assets/` — logos locais (UnB, IFB e SBC)

## Publicação no GitHub Pages

Esta pasta já pode ser publicada diretamente:

1. **No próprio repositório do site**: estará disponível em `https://danielsaad.com/maratona/retrospectivas/retrospectiva-2026/`.
2. **Em um repositório separado**: copie o conteúdo de `retrospectivas/retrospectiva-2026/` para a raiz do novo repositório e ative o **GitHub Pages** nas configurações (*Settings → Pages → Deploy from a branch → `main` / `(root)`*).
