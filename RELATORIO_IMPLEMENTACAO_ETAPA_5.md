# Nimbus3Dprint — Etapa 5: Reestruturação do Catálogo Comercial em Astro

**Branch de implementação:** `development` · **Referência anterior:** `51ddd9d` · **Destino:** ambiente de desenvolvimento (`origin/development`).

---

## 1. Alterações realizadas

- **Migração para Astro (SSG 100% estático):** substituição da arquitetura de página única com modal por geração estática multi-página (`astro@6`, `output: "static"`, `0 kB` de *framework* JS no cliente), mantendo compatibilidade direta com o Netlify (`netlify.toml` com `npm run build` → `dist`).
- **Nova página inicial comercial (`/`):** cabeçalho compacto com logótipo oficial, apresentação curta da marca sem elementos ornamentais pesados, filtros rápidos por categoria, acesso imediato à grelha dos **5 produtos publicados**, cartões de famílias de produtos, resumo em 3 passos do funcionamento das encomendas via Instagram e rodapé simples.
- **Páginas individuais partilháveis (`/produtos/<slug>/` e `/categoria/<slug>/`):** URLs próprios por produto e categoria com `<title>`, `description`, `og:image` individual e JSON-LD (`Product` / `ItemList`), permitindo partilha direta em mensagens e publicações do Instagram.
- **Remoção do simulador de encomenda:** substituído por informação visual clara de modelos, tamanhos (`Normal 8 cm` e `Mini 5,5 cm`), cores, acabamentos e exemplos reais de personalização, sem campos de escrita de nome, quantidades ou carrinho.
- **Salvaguarda do Instagram (`src/data/site.json`):** enquanto `instagramUrl` permanece por preencher (`""`), não é renderizado nenhum botão inativo nem ligação vazia (`0` *dead links*); assim que o URL oficial for colocado em `src/data/site.json`, os botões de contacto ativam-se automaticamente no cabeçalho, página inicial, páginas de produto e rodapé.
- **Compatibilidade com endereços anteriores:** redirecionamento automático das antigas âncoras (`/#peca-bolas-encantadas`, `/#peca-patinhas-magicas`, `/#peca-arvore-encantada`, `/#peca-arvore-da-familia`) para os novos URLs `/produtos/<slug>/` + ficheiro `public/_redirects` para o Netlify.

---

## 2. Nova arquitetura técnica

| Caminho | Função |
|---|---|
| `astro.config.mjs` / `package.json` / `netlify.toml` | Configuração estática (`trailingSlash: "always"`), build `astro build && node scripts/postbuild.mjs` e ambiente Netlify (`NODE_VERSION = "22"`). |
| `src/data/site.json` | Configuração central da marca, modo sazonal do logótipo (`"natal"` / `"anual"`), `instagramUrl` e passos de encomenda. |
| `src/data/categories.json` | Definição centralizada das famílias do catálogo com controlo `published: true \| false`. |
| `src/data/products/*.json` | Um ficheiro JSON estruturado por produto (preparado para futuro painel de administração Git/CMS). |
| `src/lib/catalog.js` | Carregamento tipado, filtragem automática de produtos/categorias publicados, produtos relacionados e mapa de compatibilidade de URLs antigos. |
| `src/layouts/BaseLayout.astro` | Cabeçalhos SEO, Open Graph individual, JSON-LD, acessibilidade e estrutura comum. |
| `src/components/{Header,Footer,ProductCard,ProductGallery,InstagramNotice}.astro` | Componentes reutilizáveis do catálogo e galeria interativa (setas, teclado, miniaturas, *swipe* móvel e sincronização com modelos/cores). |
| `src/pages/index.astro`, `src/pages/produtos/[slug].astro`, `src/pages/categoria/[slug].astro` | Geradores estáticos da página inicial, das 5 páginas de produto e das 4 páginas de categoria ativas (10 páginas HTML no total). |
| `scripts/postbuild.mjs` | Validação automática pós-build: remove `.gitkeep`, confirma a presença dos 27 originais WebP e bloqueia qualquer ficheiro privado em `dist/`. |

---

## 3. Estrutura do catálogo (publicado vs. preparado)

| Família / Produto | Estado | Endereço gerado | Conteúdo e destaques |
|---|---|---|---|
| **Bolas de Natal Personalizadas** | Publicado | `/produtos/bolas-de-natal-personalizadas/` | 12 fotografias reais; comparação **lado a lado dos 3 modelos circulares** (Flocos de Neve; Estrela e Flocos; Rena e Estrelas); tamanhos **Normal (8 cm)** e **Mini (5,5 cm — ideal para árvores mais pequenas)**; 5 cores e 2 acabamentos. |
| **Bolas de Natal de Duas Cores** | Publicado | `/produtos/bolas-de-natal-duas-cores/` | Publicado como produto autónomo com a fotografia real existente (`foto-18.webp`, exemplo *James* em branco + relevo dourado), pronto a receber novas fotos e opções. |
| **Patinhas Personalizadas (Cão e Gato)** | Publicado | `/produtos/patinhas-personalizadas/` | 2 fotografias reais; comparação **lado a lado Patinha de Cão** (dedos alongados/ovais, ref. exemplo *Mel*) vs. **Patinha de Gato** (dedos arredondados, ref. exemplo *Sky*); tamanhos **Normal (8 cm)** e **Mini (5,5 cm)**. |
| **Árvore Encantada** | Publicado | `/produtos/arvore-encantada/` | 9 fotografias reais; opções para famílias, empresas e clínicas com bola central suspensa e base opcional. |
| **Árvore da Família** | Publicado | `/produtos/arvore-da-familia/` | 3 fotografias reais; suporte decorativo combinando bolas de familiares e patinhas de animais. |
| **Árvore da Vida** | Preparado (`published: false`) | *(oculto até ter conteúdo real)* | Categoria em `categories.json` + molde `src/data/products/arvore-da-vida.json` + pastas de imagem criadas. |
| **Molduras** | Preparado (`published: false`) | *(oculto até ter conteúdo real)* | Categoria em `categories.json` + molde `src/data/products/molduras-personalizadas.json` + pastas de imagem criadas. |

---

## 4. Organização dos dados e imagens

- **Preservação integral:** os **27 ficheiros originais** (`arvore-01..09.webp` e `foto-01..18.webp`), as 27 miniaturas (`mini-*.webp`), os 26 derivados `600w` (`capa-*.webp`) e os logótipos oficiais foram movidos intactos para `public/assets/`, mantendo os mesmos caminhos públicos `/assets/...` e o mesmo SHA-256 (`0` divergências).
- **Estrutura pronta para novas imagens:** criada a árvore `public/assets/catalogo/<familia>/{principal,modelos,ambiente,detalhe}/` para as 6 famílias. Nos JSON de *Bolas* e *Patinhas*, cada modelo já inclui o campo `individualImageSlot` (ex.: `/assets/catalogo/bolas-personalizadas/modelos/modelo-1-flocos.webp`, `/assets/catalogo/patinhas/modelos/patinha-gato-sky.webp`) para substituição direta das fotografias provisórias assim que as imagens isoladas forem disponibilizadas.

---

## 5. Comparação visual e funcional (Antes vs. Depois)

| Dimensão | Etapa 4 (Página única) | Etapa 5 (Catálogo Astro) |
|---|---|---|
| Acesso aos produtos | Após grande capa ilustrada com anéis e partículas Canvas; abertura em janela modal `<dialog>`. | Grelha comercial imediata logo abaixo de faixa compacta; cada produto abre numa página dedicada partilhável. |
| Endereços para o Instagram | Apenas âncoras `#peca-...` sem Open Graph individual por produto. | URLs estáticos próprios `/produtos/<slug>/` e `/categoria/<slug>/` com `og:image` e metadados individuais. |
| Modelos e tamanhos | Texto genérico resumido na modal. | Cartões comparativos lado a lado (3 modelos de bolas; cão vs. gato nas patinhas) e escala visual `8 cm` vs. `5,5 cm`. |
| Personalização | Campo de escrita de nome e cópia de texto na modal. | Catálogo puramente informativo (modelos, tamanhos, cores, acabamentos e exemplos reais), esclarecendo que os nomes nas fotos são exemplos. |

---

## 6. Capturas de ecrã (Desktop e Mobile)

Guardadas fora da pasta pública em `documentacao/etapa-5/`:

- [computador-home.jpg](documentacao/etapa-5/computador-home.jpg) — Página inicial comercial (`1440×900`) com os 5 produtos, filtros e passos de encomenda.
- [computador-produto-bolas.jpg](documentacao/etapa-5/computador-produto-bolas.jpg) — Página *Bolas de Natal Personalizadas* com galeria, tamanhos `8 cm` / `5,5 cm` e os 3 modelos circulares lado a lado.
- [computador-produto-patinhas.jpg](documentacao/etapa-5/computador-produto-patinhas.jpg) — Página *Patinhas Personalizadas* com comparação *Patinha de Cão* (*Mel*) vs. *Patinha de Gato* (*Sky*).
- [computador-produto-bicolor.jpg](documentacao/etapa-5/computador-produto-bicolor.jpg) — Página autónoma *Bolas de Natal de Duas Cores* (*James*).
- [telemovel-home.jpg](documentacao/etapa-5/telemovel-home.jpg) — Página inicial em telemóvel (`390×844`).
- [telemovel-produto-bolas.jpg](documentacao/etapa-5/telemovel-produto-bolas.jpg) — Página *Bolas de Natal Personalizadas* em telemóvel.
- [telemovel-produto-patinhas.jpg](documentacao/etapa-5/telemovel-produto-patinhas.jpg) — Página *Patinhas Personalizadas* em telemóvel.

---

## 7. Resultados dos testes e métricas de desempenho

Testes executados em Chrome *headless* via CDP sobre a pasta `dist/` compilada:

| Verificação | Resultado medido |
|---|---|
| Build Astro + `postbuild.mjs` | **10 páginas HTML** compiladas em **~1,0 s** (`97` ficheiros públicos em `dist/`, **0 ficheiros privados**). |
| Integridade das 27 fotos originais | **0 divergências SHA-256** entre origem e `dist/assets/`. |
| LCP em rede móvel simulada (`390×844`, `80 ms`, `1,2 Mbit/s`) | **`932 ms`** (melhoria de **-52%** face aos `1 936 ms` da Etapa 4; `9` ficheiros iniciais, `426,8 kB`). |
| Ocupação de CPU móvel 4× em repouso (`TaskDuration`) | **`0,2%`** (`Script: 0,0%`, `Layout: 0,0%`, `RecalcStyle: 0,0%` — face a `97,0%` na Etapa 3.2 e `26,9%` na Etapa 4). |
| Navegação, filtros e URLs diretos | Filtros na Home (`5 / 1 / 1 / 1 / 2`), acesso direto às 5 páginas de produto e 4 categorias, sincronização modelo→galeria (`2/12` e `7/12`) e redirecionamento `/#peca-patinhas-magicas` → `/produtos/patinhas-personalizadas/` validados. |
| Ligações vazias e famílias ocultas | **0 ligações vazias/inativas** em todas as páginas; *Árvore da Vida* e *Molduras* confirmadas ocultas. |
| Responsividade (`320`, `360`, `390`, `768`, `1024`, `1440 px`) | **Zero transbordo horizontal** (`overflowX: false`) e **zero sobreposição** no cabeçalho em todas as resoluções testadas (Home e páginas de produto). |
| Acessibilidade móvel e consola JS | **0 textos `< 12 px`**, **0 alvos interativos `< 44×44 px`**, **0 imagens sem `width`/`height`** e **0 erros ou avisos JavaScript**. |

---

## 8. Limitações identificadas e informação ainda necessária

1. **Imagens individuais isoladas dos modelos:** os cartões comparativos dos 3 modelos de bolas e dos 2 modelos de patinhas utilizam provisoriamente fotografias reais existentes (com nota explicativa). Assim que forem disponibilizadas as imagens individuais (incluindo a patinha de gato com o exemplo *Sky*) e novas fotos de *Bolas de Duas Cores*, basta colocá-las em `public/assets/catalogo/<familia>/modelos/` e atualizar o campo `image` no respetivo JSON.
2. **Dados comerciais pendentes para ativação futura:**
   - URL oficial do perfil de Instagram (a preencher em `src/data/site.json` → `"instagramUrl"`).
   - Preços por produto/tamanho, caso a marca decida apresentá-los (`"price"` nos ficheiros `src/data/products/*.json`).
   - Fotografias e descrições reais para publicar *Árvore da Vida* e *Molduras* (`"published": true`).

---

## 9. Próximos passos recomendados (Etapa 6)

1. Integrar o URL oficial do Instagram, as imagens individuais definitivas dos modelos de bolas e patinhas (*Mel* / *Sky*) e eventuais preços oficiais.
2. Configurar o painel visual de administração (**Sveltia CMS / Decap CMS** em `/admin`) diretamente ligado aos ficheiros `src/data/products/*.json` e `src/data/categories.json`, permitindo adicionar produtos, fotografias e preços sem editar código.
