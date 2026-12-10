# Nimbus3Dprint — Etapa 5.1: Simplificação do Catálogo Comercial

**Branch:** `development` · **Referência anterior:** `4d6193f` · **Destino:** `origin/development` (branch `main` inalterada).

## 1. Alterações realizadas

1. **Organização e integração das 5 novas imagens individuais dos modelos:**
   - Movidas da pasta `modelos/` na raiz para a estrutura do catálogo em `public/assets/catalogo/`:
     - `public/assets/catalogo/bolas-personalizadas/modelos/bola-modelo-1.webp` — **Estrelas e Flocos** (exemplo *Carlos*).
     - `public/assets/catalogo/bolas-personalizadas/modelos/bola-modelo-2.webp` — **Rena Encantada** (exemplo *Anita*).
     - `public/assets/catalogo/bolas-personalizadas/modelos/bola-modelo-3.webp` — **Flocos de Neve** (exemplo *Afonso*).
     - `public/assets/catalogo/patinhas/modelos/patinha-cao.webp` — **Patinha de Cão** (exemplo *Mel*).
     - `public/assets/catalogo/patinhas/modelos/patinha-gato.webp` — **Patinha de Gato** (exemplo *Sky*).
   - Utilizadas exclusivamente nas secções `#modelos` de comparação lado a lado (`3` colunas em desktop / `2` em mobile para Bolas; `2` colunas lado a lado em desktop e mobile para Patinhas), com proporção `1:1`, fundo uniforme e `object-fit: contain` (dimensões consistentes sem deformação nem cortes).
   - Removida a pasta vazia `modelos/` da raiz e preservadas intactas todas as **27 fotografias reais** nas galerias dos produtos.

2. **Simplificação das cores e eliminação de interações desnecessárias:**
   - Removida toda a interação que alterava/filtrava a galeria ao clicar em cores ou modelos (removidos botões `data-select-gallery`, `<script>` da página de produto e listener `nimbus:select-photo` em `ProductGallery.astro`).
   - Amostras de cor convertidas em lista meramente informativa (`.color-list` / `.color-item`: pequena amostra visual + nome da cor).
   - Corrigida a cor **Rosa** para **Vermelho** (`#c93338`) em `src/data/products/bolas-de-natal-personalizadas.json` (ficando *Dourado*, *Verde*, *Vermelho* e *Branco* sem adicionar cores não confirmadas e mantendo todas as 12 fotos reais na galeria).
   - Removida a repetição do bloco de modelos em `bolas-de-natal-duas-cores.json` (enquanto tem apenas 1 fotografia).

## 2. Ficheiros alterados e adicionados

- `public/assets/catalogo/bolas-personalizadas/modelos/bola-modelo-{1,2,3}.webp`
- `public/assets/catalogo/patinhas/modelos/patinha-{cao,gato}.webp`
- `src/data/products/bolas-de-natal-personalizadas.json`, `patinhas-personalizadas.json`, `bolas-de-natal-duas-cores.json`, `arvore-encantada.json`, `arvore-da-familia.json`
- `src/pages/produtos/[slug].astro`, `src/components/ProductGallery.astro`, `src/styles/global.css`
- Capturas em `documentacao/etapa-5-1/*.jpg` e este relatório (`RELATORIO_IMPLEMENTACAO_ETAPA_5_1.md`).

## 3. Validação executada

- **Build Astro + `postbuild.mjs`:** 10 páginas HTML compiladas em **~0,94 s** (`102` ficheiros públicos em `dist/`, **27 originais intactos**, **0 ficheiros privados ou ZIP**).
- **Validação em Chrome (`dist/` em `127.0.0.1`):**
  - Todas as 5 novas imagens carregadas (`brokenImgs: 0`) exclusivamente em `#modelos`, com alturas idênticas (`402 px` nas 3 bolas; `414 px` nas 2 patinhas) e `object-fit: contain`.
  - Cores confirmadas: *Dourado*, *Verde*, *Vermelho* e *Branco* (`hasRosa: false`), `0` botões interativos de cor/modelo, `0` ligações inválidas e todas as galerias preservadas (`12` fotos em Bolas, `2` fotos em Patinhas).
  - Responsividade limpa sem transbordo horizontal em `1440×900`, `390×844` (modelos lado a lado em 2 colunas) e `320×568`; **0 erros ou avisos JavaScript**.
- **Capturas:** [computador-bolas-modelos.jpg](documentacao/etapa-5-1/computador-bolas-modelos.jpg), [computador-patinhas-modelos.jpg](documentacao/etapa-5-1/computador-patinhas-modelos.jpg), [telemovel-bolas-modelos.jpg](documentacao/etapa-5-1/telemovel-bolas-modelos.jpg) e [telemovel-patinhas-modelos.jpg](documentacao/etapa-5-1/telemovel-patinhas-modelos.jpg).

## 4. Publicação Git

Commit criado exclusivamente na branch `development` e enviado para `origin/development` (identificador do commit confirmado na resposta final e no histórico Git da branch `development`).
