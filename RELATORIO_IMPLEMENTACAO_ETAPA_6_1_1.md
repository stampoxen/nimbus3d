# Relatório de Implementação — Etapa 6.1.1 (Integração do Novo Banner Principal)

**Projeto:** Nimbus3Dprint  
**Branch:** `development` (a partir do commit `82ed7d3` da Etapa 6.1; branch `main` inalterada em `0b8835c`)  
**Arquitetura:** Astro v6 (`output: "static"`) + CSS e JavaScript nativo

---

## 1. Alterações Realizadas

1. **Disponibilização intacta do novo banner WebP** ([`public/assets/banner-nimbus-natal.webp`](file:///c:/Users/João/Desktop/3D/site/public/assets/banner-nimbus-natal.webp)):
   - O ficheiro panorâmico fornecido (`3067 × 1312 px`, `528 668 B`, proporção `2,338 : 1`) foi renomeado a partir do ficheiro carregado em `public/assets/` para `public/assets/banner-nimbus-natal.webp` sem qualquer recompressão ou alteração de píxeis (`SHA-256: 6F9D159E017644593D40A984364AF9192B30400779B78F16FE5FA1DB49E6CCF1`).
2. **Composição panorâmica de largura total no Hero** ([`src/pages/index.astro`](file:///c:/Users/João/Desktop/3D/site/src/pages/index.astro), [`src/styles/global.css`](file:///c:/Users/João/Desktop/3D/site/src/styles/global.css)):
   - Removida a moldura individual anterior (`.hero-art`) e integrada a imagem panorâmica a `100%` da largura útil com `aspect-ratio: 3067 / 1312`, preservando 100% dos produtos (molduras em coração, três Árvores Encantadas, bolas de duas cores, bolas personalizadas suspensas e Árvore da Vida) sem deformações nem recortes.
   - **Desktop (`> 900 px`)**: textos HTML originais (*«ATELIER DE CRIAÇÃO · PORTUGAL»*, *«Onde a magia ganha forma.»* com *«forma.»* em itálico dourado Georgia, parágrafo descritivo e botão *«Descobrir coleção ↘»*) posicionados no espaço negativo superior esquerdo do banner com vinheta escura elíptica subtil para legibilidade máxima, deixando todos os produtos — incluindo as molduras no canto inferior esquerdo — livres e iluminados, além de transição suave para o cabeçalho e para a faixa animada `.ticker`.
   - **Mobile e Tablet (`<= 900 px`)**: textos e botão apresentados acima da imagem panorâmica completa, unidos por gradientes verticais suaves em `#090d1c`, garantindo leitura imediata, visibilidade integral de todos os produtos sem ampliação excessiva e redução da altura total da página inicial em mobile (`3 885 px` → `3 517 px` a `390 px`).
3. **Hierarquia exata das camadas visuais (`1 → 5`) e preservação das partículas `#stars`**:
   - Removido o contexto de empilhamento intermédio de `<main>` para intercalar o `<canvas id="stars">` original diretamente sobre o banner sem criar um segundo sistema de partículas:
     1. Imagem do banner (`.hero-banner-stage`, `z-index: 1`)
     2. Gradientes de legibilidade e integração (`.hero-banner-shade`, `z-index: 2`, `pointer-events: none`)
     3. Partículas animadas douradas/neve (`#stars`, `z-index: 3`, `pointer-events: none` — mesma cor `#f5d894`, velocidade, densidade, `prefers-reduced-motion` e pausa em separador oculto)
     4. Textos e botão do Hero (`.hero-copy`, `z-index: 4`) e restantes secções/cartões (`z-index: 4`)
     5. Cabeçalho e navegação fixos (`.site-header`, `z-index: 20`)

---

## 2. Desempenho e Testes Realizados

- **Carregamento otimizado do Hero** ([`src/layouts/BaseLayout.astro`](file:///c:/Users/João/Desktop/3D/site/src/layouts/BaseLayout.astro)): adicionado `<link rel="preload" as="image" href="/assets/banner-nimbus-natal.webp" type="image/webp" fetchpriority="high">` exclusivo na página inicial, dimensões explícitas `width="3067" height="1312"`, `loading="eager"` e `fetchpriority="high"`, evitando qualquer deslocamento de layout (`CLS = 0`).
- **Build Astro + `scripts/postbuild.mjs`**: `10` páginas HTML estáticas compiladas em `944 ms` (`104` ficheiros públicos, `7,12 MB`, **27 fotografias originais presentes**, **0 ficheiros privados ou ZIP em `dist/`**).
- **Validação automatizada em Chrome Headless nas 7 larguras (`320`, `390`, `430`, `768`, `1024`, `1440` e `1920 px`)**:
  - `overflow: false`, `fullWidth: true`, `aspectRatioMatch: true` e `brokenImages: 0` nas 7 resoluções.
  - Em `1024`, `1440` e `1920 px`, o bloco `.hero-copy` mantém-se na metade superior esquerda (`copyBottomRatio: 0,464` a `1920 px`; `0,539` a `1440 px`), sem cobrir os produtos.
  - Confirmada animação ativa de `#stars` sobre a área do banner (`604` píxeis iluminados por frame e variação de `972` píxeis entre frames), clique direto funcional em *«Descobrir coleção ↘»* (`ctaClickable: true` → scroll para `#colecao`), funcionamento intacto das páginas de produto e do assistente de orçamento, e **`0` erros JavaScript ou falhas HTTP**.

---

## 3. Capturas de Ecrã (`documentacao/etapa-6-1-1/`)

- **Banner Desktop (`1920 px`, `1440 px` e `1024 px`):** [banner-desktop-1920.jpg](file:///c:/Users/João/Desktop/3D/site/documentacao/etapa-6-1-1/banner-desktop-1920.jpg) | [banner-desktop-1440.jpg](file:///c:/Users/João/Desktop/3D/site/documentacao/etapa-6-1-1/banner-desktop-1440.jpg) | [banner-desktop-1024.jpg](file:///c:/Users/João/Desktop/3D/site/documentacao/etapa-6-1-1/banner-desktop-1024.jpg)
- **Banner Tablet e Mobile (`768 px`, `390 px` e `320 px`):** [banner-tablet-768.jpg](file:///c:/Users/João/Desktop/3D/site/documentacao/etapa-6-1-1/banner-tablet-768.jpg) | [banner-mobile-390.jpg](file:///c:/Users/João/Desktop/3D/site/documentacao/etapa-6-1-1/banner-mobile-390.jpg) | [banner-mobile-320.jpg](file:///c:/Users/João/Desktop/3D/site/documentacao/etapa-6-1-1/banner-mobile-320.jpg)
- **Página Inicial Completa (Desktop `1440 px` e Mobile `390 px`):** [home-completa-desktop-1440.jpg](file:///c:/Users/João/Desktop/3D/site/documentacao/etapa-6-1-1/home-completa-desktop-1440.jpg) | [home-completa-mobile-390.jpg](file:///c:/Users/João/Desktop/3D/site/documentacao/etapa-6-1-1/home-completa-mobile-390.jpg)

---

## 4. Limitações e Publicação Git

- Tal como definido nos requisitos, os novos produtos visíveis na fotografia panorâmica (molduras em coração e Árvore da Vida) permanecem apenas na composição visual do banner, mantendo as respetivas famílias ocultas (`published: false`) no catálogo até futura autorização comercial.
- Commit criado exclusivamente na branch `development` (a partir de `82ed7d3`) e enviado para `origin/development`, permanecendo `main` inalterada em `0b8835c` (o identificador exato do commit final consta do histórico Git de `development` e da mensagem de entrega).
