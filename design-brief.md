# Design Brief — Celebrações da Cultura Alemã (infográfico + site)

- **Superfície / registro:** Editorial impresso (infográfico A4) + site de conteúdo com motion (registro: marca + editorial)
- **Usuário & contexto:** Público brasileiro geral (escola/cultura). Lê o infográfico impresso na mão e, via QR code, acessa o site no celular para se aprofundar com imagens e animação.
- **Job principal:** Apresentar 5 celebrações alemãs de forma clara e bonita — no papel, transmitir o panorama; no site, contar **o que é** e **como surgiu** cada uma, com imagens e movimento.
- **Design read (1 linha):** Editorial alemão de alto contraste — preto/carvão, vermelho e dourado da bandeira usados com sofisticação; tipografia forte, grids limpos, motion contido e narrativo.
- **Vibe:** editorial · contrastado · culto  ·  **Anti-referências:** gradiente roxo→azul genérico, clipart infantil, três cards idênticos centralizados, texto cinza-claro sobre cor (ilegível na impressão)
- **Tokens:**
  - Paleta: `#111111` (tinta) · `#F5F1E6` (papel/creme) · `#C8102E` (vermelho alemão) · `#1A1A1A` (carvão) · `#E8A200` (dourado) · `#3B3B3B` (texto secundário)
  - Tipografia: Títulos **Playfair Display** (serifa editorial) · Texto **Inter/Source Sans** · Rótulos em caixa-alta com tracking
  - Escala: 1.25 · Raio: 4px (impresso) / 12px (web) · Sombra: discreta · Espaçamento base: 8px
- **Estilo-skill escolhido:** high-end-visual-design (editorial), com motion via emil-design-eng
- **Stack & restrições:**
  - Infográfico: HTML + CSS com `@page` em A4 exato (vertical 210×297mm e horizontal 297×210mm), print-color-exact, contraste AA, pronto para "Imprimir → PDF".
  - Site: estático sem build (HTML/CSS/JS + GSAP ScrollTrigger via CDN) para deploy direto no GitHub Pages. Mobile-first. `prefers-reduced-motion` respeitado.
- **Estados obrigatórios:** site — carregamento (imagens com fallback), foco/teclado, reduced-motion. Infográfico — versão tela vs. impressão.
- **Escopo desta rodada:** infográfico A4 vertical + A4 horizontal; site de 1 página com hero + 5 seções narrativas + créditos; QR code; repositório + GitHub Pages.
- **Celebrações:** Oktoberfest · Weihnachten/Mercados de Natal · Karneval (Fasching) · Ostern (Páscoa) · Tag der Deutschen Einheit
- **Referências:** fotos reais (Wikimedia Commons, licenças livres — ver `assets/img/CREDITS.json`) + ilustrações vetoriais SVG autorais por celebração.
