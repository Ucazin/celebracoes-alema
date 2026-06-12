# Celebrações da Cultura Alemã 🇩🇪

Projeto educativo em duas partes:

1. **Infográfico impresso (A4)** — versões **vertical** e **horizontal**, prontas para imprimir, com alto contraste e imagens reais.
2. **Site com motion design** — apresenta cada celebração com imagens e animação ao rolar a página. Acessado pelo **QR code** do infográfico.

As cinco celebrações: **Oktoberfest**, **Weihnachten** (Natal/mercados), **Karneval**, **Ostern** (Páscoa) e **Tag der Deutschen Einheit** (Dia da Unidade Alemã).

🔗 **Site:** https://ucazin.github.io/celebracoes-alema/
*(ajuste a URL se o nome de usuário/repositório for diferente — veja “Deploy” abaixo)*

---

## 📁 Estrutura

```
.
├── index.html                  # Site (GitHub Pages serve a partir daqui)
├── infografico/
│   ├── vertical.html           # Infográfico A4 retrato
│   ├── horizontal.html         # Infográfico A4 paisagem
│   └── print.css               # Estilos de impressão compartilhados
├── assets/
│   ├── css/site.css            # Estilo do site
│   ├── js/data.js              # Conteúdo das 5 celebrações (fonte única)
│   ├── js/site.js              # Montagem + animações (GSAP ScrollTrigger)
│   ├── img/                    # Fotos (Wikimedia Commons) + QR code
│   └── svg/                    # Ilustrações autorais (uma por celebração)
├── pdf/                        # PDFs A4 prontos para imprimir
├── scripts/                    # Geradores (imagens, QR, PDF, screenshots, servidor)
└── design-brief.md             # Direção de design do projeto
```

## 🖨️ Imprimir o infográfico

**Opção rápida:** use os PDFs prontos em [`pdf/`](pdf/):
- `infografico-vertical-A4.pdf`
- `infografico-horizontal-A4.pdf`

**A partir do HTML:** abra `infografico/vertical.html` (ou `horizontal.html`) no navegador →
`Ctrl/Cmd + P` → Destino **“Salvar como PDF”** → Papel **A4** → Margens **Nenhuma** →
ative **“Gráficos de plano de fundo”**.

## 🌐 Rodar o site localmente

```bash
npm install        # instala ferramentas de geração (opcional, só para regenerar assets)
npm run serve      # serve em http://localhost:8123
```
Ou simplesmente abra o `index.html` num servidor estático de sua preferência.

## 🔁 Regenerar assets (opcional)

```bash
npm run images                                   # rebaixa as fotos (Wikimedia Commons)
node scripts/make-qr.mjs <URL-do-site>           # gera o QR code para a URL final
node scripts/make-pdf.mjs                         # gera os PDFs A4 (precisa do servidor no ar)
node scripts/make-shots.mjs                       # screenshots de QA (mobile/tablet/desktop)
```

## 🚀 Deploy no GitHub Pages

1. Crie um repositório (ex.: `celebracoes-alema`) na sua conta.
2. Suba os arquivos:
   ```bash
   git init
   git add .
   git commit -m "Infográfico + site das celebrações alemãs"
   git branch -M main
   git remote add origin https://github.com/<SEU-USUARIO>/celebracoes-alema.git
   git push -u origin main
   ```
3. No GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch →
   Branch: `main` / `/ (root)` → Save.**
4. Em ~1 min o site fica no ar em `https://<SEU-USUARIO>.github.io/celebracoes-alema/`.
5. Se a URL final for diferente da usada no QR, **regenere o QR** com a URL correta
   (`node scripts/make-qr.mjs <URL>`), faça commit e reimprima o infográfico.

## 📸 Créditos das imagens

Fotos do **Wikimedia Commons** sob licenças livres:

| Celebração | Autor | Licença |
|---|---|---|
| Oktoberfest | Jan Czeczotka | CC BY-SA 4.0 |
| Mercado de Natal (Nuremberg) | Stoschmidt | CC BY-SA 3.0 |
| Karneval (Aachen) | Aymx | Domínio público |
| Páscoa / Osterbrunnen | Edbruynzeels | CC BY-SA 4.0 |
| Portão de Brandemburgo | Pro2 | CC BY-SA 3.0 |

Detalhes em [`assets/img/CREDITS.json`](assets/img/CREDITS.json). As **ilustrações SVG** são originais deste projeto.

## 📄 Licença

Código e ilustrações: **MIT**. As fotografias seguem as licenças individuais acima
(CC BY-SA / domínio público) — mantenha a atribuição ao reutilizá-las.
