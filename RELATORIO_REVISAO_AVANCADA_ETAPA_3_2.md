# Nimbus3Dprint — Etapa 3.2: Revisão Avançada e Direção Criativa

**Branch de análise:** `development` (`3f62d6a`) · **Data:** 10 de dezembro de 2026 · **Âmbito:** Auditoria visual, criativa, comercial e técnica (sem alteração de código nem publicação).

---

## 1. Avaliação global do website

Ao longo das Etapas 1 a 3.1, o website da **Nimbus 3D Print** evoluiu de um protótipo estático pesado (V4) para uma peça editorial cuidada (*O Livro do Atelier*), com otimização real de miniaturas, código limpo sem dependências externas, animações respeitadoras de `prefers-reduced-motion` e uma sequência original de abertura/fecho das fichas de produto. Tecnicamente e esteticamente, o trabalho atual está acima de um modelo genérico gerado por IA.

Contudo, **avaliado de forma independente face ao objetivo real do negócio — vender peças personalizadas em impressão 3D com aparência de loja online profissional e alinhamento com a identidade oficial da marca — o website apresenta hoje três desconexões estruturais:**

1. **Desconexão de identidade visual:** O site ignora o logótipo oficial da marca (`NIMBUS logo Natal.jpg`), substituindo-o por um monograma editorial inventado (`assets/sinete.svg`), grafia unida em serifa clássica (`Nimbus3Dprint` em *Georgia*) e uma estética de livro antigo/museu do século XVIII (*«Colofão»*, *«Gabinete de Curiosidades»*, *«Fig. 01»*) que não comunica o ADN real do logótipo oficial (**NIMBUS 3D PRINT**, com extrusor de impressão 3D em lilás-gelo `#CDCFFF`, o «3» em raio dourado `#F2D748` e céu índigo estrelado `#1D1B6E`).
2. **Ausência de experiência comercial e funil quebrado:** O site funciona como um catálogo contemplativo, não como uma loja profissional de encomendas personalizadas. Não existem preços, amostras visuais de cores, campo de simulação/indicação de nome personalizado, prazos de produção/envio, prova social nem botão de encomenda funcional — o percurso termina na mensagem *«Instagram por disponibilizar.»*.
3. **Limites técnicos ocultos em dispositivos móveis e SEO:** A medição em Chrome com estrangulamento de CPU móvel (4×) revelou **97,0% de ocupação contínua da *main thread*** na capa em repouso (45,9% apenas em recálculo de estilos CSS/SVG). Além disso, sem JavaScript ou para robôs de partilha social, o catálogo fica vazio e não existem URLs individuais por produto nem metadados Open Graph.

**Veredito executivo:** A base visual noturna/dourada, as fotografias reais e o motor modular de invocação devem ser aproveitados, mas a direção criativa precisa de evoluir de *«livro de museu»* para **«Atelier Mágico de Impressão 3D Contemporâneo»** — integrando o logótipo oficial vetorizado, transformando a magia num elemento funcional da personalização do produto e adotando geração estática de páginas de produto para suportar o crescimento comercial no Netlify.

---

## 2. Classificação fundamentada por área (0 a 10)

| Área avaliada | Nota | Fundamentação crítica e independente |
|---|---:|---|
| **1. Qualidade gráfica e direção artística** | **7,5 / 10** | Composição coesa, bom contraste entre secções escuras e fundo marfim, sem aspeto de *template* genérico. Penalizada pelo excesso de vocabulário livresco/arcaico (*Colofão*, *Fig. 01*, *Volume I*) e pela repetição da mesma fotografia (`capa-foto-08.webp`) no catálogo e na secção *Atelier*. |
| **2. Identidade visual e integração do logótipo oficial** | **3,0 / 10** | O logótipo oficial (`NIMBUS logo Natal.jpg`) não está integrado. O cabeçalho usa `sinete.svg` + texto *Georgia* (`Nimbus3Dprint`), criando uma rutura total para quem vem das redes sociais da marca e reconhece o extrusor 3D, o raio dourado do `3D` e o fundo índigo `#1D1B6E`. |
| **3. Qualidade das animações existentes** | **7,5 / 10** | Revelações em scroll, partículas douradas na capa e traçado do sinete são elegantes e pausam corretamente fora de ecrã. Perdem pontos pelo custo elevado de recálculo de estilo dos anéis SVG na capa em CPU móvel e pelo rasto do cursor que continua puramente decorativo. |
| **4. Experiência mágica de abertura e fecho dos produtos** | **8,0 / 10** | A convergência de rastos luminosos desde o cartão clicado até ao círculo geométrico central e a dissipação em faíscas no fecho têm personalidade real. Contudo, ~780 ms em *todas* as aberturas torna-se lento quando o cliente quer comparar várias peças seguidas, e o traçado assimétrico da estrela central parece momentaneamente ponteiros de relógio aos ~160 ms. |
| **5. Impacto visual da página inicial** | **7,8 / 10** | Primeiro ecrã forte, fotografia real nítida em moldura em arco e proposta de valor legível em português. Falta impacto de marca própria (ausência do universo cromático índigo/lilás-gelo/ouro vivo do logótipo e ausência de prova imediata de personalização/preço). |
| **6. Tipografia, cores, espaçamentos e composição** | **6,8 / 10** | Uso exclusivo de fontes de sistema (*Georgia*, *Segoe UI*, *Lucida Console*). *Lucida Console* parece datada em Windows e a aparência varia entre iOS, Android e Windows. Em telemóvel existem textos abaixo de 12 px (até `9,28 px` no rodapé da capa). |
| **7. Aparência de loja online profissional** | **3,5 / 10** | Parece uma brochura editorial e não uma loja onde se pode encomendar. Faltam preços/intervalos, amostras de cores de filamento, campos de personalização, tempos de produção/entrega, avaliações, produtos relacionados e um canal de encomenda operacional. |
| **8. Experiência de navegação em computador e telemóvel** | **6,8 / 10** | Zero transbordo horizontal entre 320 px e 1440 px e grelhas bem adaptadas (2 e 4 colunas). Penalizada por 11 alvos de toque abaixo de `44×44 px` em mobile, barra de deslocação horizontal espessa do Windows nas miniaturas da galeria e ausência de gesto *swipe* na galeria móvel. |
| **9. Rapidez, fluidez e desempenho** | **7,2 / 10** | Excelente peso inicial (~326 kB, LCP ~1,51 s em rede móvel simulada, `0,8 MB` de heap JS e `199` nós DOM). Porém, a capa mantém **97% da *main thread* ocupada** sob CPU móvel 4× devido às animações SVG/pseudo-elemento contínuas, e as fotos 2 a 13 da galeria ainda transferem originais completos sem derivado intermédio. |
| **10. Acessibilidade** | **7,4 / 10** | Bom suporte a teclado, retorno de foco no `<dialog>`, `aria-pressed` nos filtros e respeito rigoroso por `prefers-reduced-motion: reduce`. Falha nos tamanhos mínimos de toque (`< 44 px`), micro-texto (`9,28–11,2 px`), `<h2 id="detail-title">` vazio no DOM inicial e 5 elementos `<img>` sem atributos `width`/`height`. |
| **11. Organização, manutenção e escalabilidade do código** | **6,2 / 10** | Código nativo legível para 4 produtos, mas já concentrado num único `app.js` de 859 linhas (29 kB), um `style.css` de 441 linhas (27,5 kB) e uma lista manual `PUBLIC_FILES` em `scripts/build.py`. Não escala de forma limpa para dezenas de produtos, múltiplas coleções sazonais e painel de administração. |
| **12. Preparação para futuras funcionalidades comerciais** | **4,8 / 10** | `products.js` não possui identificadores estáveis (`id`/`slug`), preços, variantes de cor, regras de personalização, dimensões ou coleções múltiplas; a arquitetura de página única sem rotas impede fichas partilháveis no Instagram e SEO por produto. |

**Média global ponderada do estado atual:** **6,4 / 10** *(base estética e fotográfica sólida, mas incompleta enquanto identidade oficial de marca e plataforma comercial)*.

---

## 3. Pontos fortes a preservar

1. **Fotografias reais autênticas e otimização inicial eficaz:** Os 27 originais WebP mostram produtos reais com nomes portugueses reconhecíveis (*Dora*, *Ana*, *Afonso*, *João*, *Bobby*, *Kira*, *Mike*), e as 27 miniaturas (`mini-*.webp`, ~100 kB no total) eliminaram o desperdício de 2,7 MB na abertura de galerias.
2. **Zero erros de execução e excelente tempo de primeira pintura:** `0` erros/avisos de consola ou falhas de rede; LCP preservado porque a fotografia principal da capa (`arvore-05.webp`) não fica bloqueada por `opacity: 0`.
3. **Disciplina exemplar em acessibilidade de movimento e teclado:** Fecho por `Escape`, reposição de foco no cartão de origem e desativação total de animações/Canvas em `prefers-reduced-motion: reduce`.
4. **Motor modular `createMagicInvocation`:** A arquitetura de palco em *top-layer* (`popover="manual"`) com pré-carregamento imediato aos `0 ms` está bem isolada e pode ser reaproveitada ou simplificada para transições entre cartões e páginas de produto.
5. **Isolamento seguro de compilação (`dist/`):** `scripts/build.py` garante que relatórios, documentação e ficheiros locais não são expostos no Netlify.

---

## 4. Pontos fracos e elementos genéricos, antiquados ou pouco profissionais

1. **Percurso de compra inexistente (crítico):** O botão *«Contacto do atelier ↗»* fecha a ficha e leva a *«Instagram por disponibilizar.»*. Para um visitante pronto a encomendar, isto transmite abandono ou projeto inacabado.
2. **Tipografia monoespaçada e serifada de sistema (*Lucida Console* / *Georgia*):** Em Windows, os rótulos em `Lucida Console` (`FIG. 01`, `CAPÍTULO I`, `GABINETE DE CURIOSIDADES`) parecem texto técnico dos anos 90/2000 em vez de hotelaria/joalharia ou fantasia moderna.
3. **Metáfora editorial excessivamente académica:** Termos como *«Colofão»*, *«Fig. 01»*, *«Gabinete de Curiosidades»* e *«Estudo de forma / 01»* distanciam emocionalmente o cliente que procura um presente personalizado de Natal, Dia da Mãe ou animal de estimação.
4. **Cartões mudos comercialmente:** Não indicam preço (*«Desde X €»*), número de fotografias, cores disponíveis nem um botão claro de ação (*«Personalizar peça»*).
5. **Fotografia repetida na secção *Notas do Atelier*:** Reutilizar a capa de *Bolas Encantadas* (`capa-foto-08.webp`) logo abaixo da grelha empobrece a narrativa; falta mostrar o processo real (impressão camada a camada, bobinas de filamento dourado/colorido, acabamento manual) ou os 3 passos simples de encomenda.
6. **Barra de deslocação horizontal nativa do Windows em `#thumbs`:** Na ficha em computador (`computador-ficha.jpg`), surge uma barra cinzenta/dourada espessa com setas quadradas por baixo das miniaturas, quebrando o rigor visual da janela escura.
7. **Ausência total de catálogo sem JavaScript (`telemovel-sem-javascript.jpg`):** Com JS desativado ou durante indexação simples, os filtros aparecem vazios acima de uma mensagem técnica.

---

## 5. Problemas técnicos encontrados (verificados em execução)

| Gravidade | Problema técnico | Evidência medida nesta revisão | Impacto real |
|---|---|---|---|
| **Alta** | Saturação de CPU móvel na capa em repouso | Em `390×844` com *CPU throttling* 4×: **`TaskDuration = 97,0%`** (`RecalcStyleDuration = 45,9%`, `ScriptDuration = 7,6%`, `LayoutDuration = 6,4%`) e loop `requestAnimationFrame` sem limite de FPS (`272–280 fps` em ambiente *headless*). | Consumo elevado de bateria e aquecimento em telemóveis de gama média devido às animações CSS em grupos `<svg>` (`.ring-outer`, `.ring-inner`, `.plate-stars`) combinadas com `.cover::before` (`inset: -15%`). |
| **Alta** | Catálogo invisível sem JS e zero SEO por produto | `metaOG: false`, `canonical: false`, `jsonld: false`; `#products` vazio no HTML inicial. | Partilhas no Instagram/WhatsApp não mostram pré-visualização rica nem permitem enviar ligação direta para uma peça específica. |
| **Média** | Quedas pontuais de fotogramas na invocação em CPU móvel 4× | `mob4x_invocation_frames`: `3` fotogramas acima de `33,4 ms` durante a abertura. | Sobreposição simultânea de `backdrop-filter: blur(4px)`, `filter: brightness(...)` no `<dialog>`, traçado `stroke-dashoffset` SVG e Canvas 2D. |
| **Média** | 11 alvos interativos abaixo de `44×44 px` em telemóvel | Medição DOM a `390×844`: `Voltar à capa ↑` (`113×16`), logótipo (`133×27`), ligações do rodapé (`30 px` alt.), filtros (`40 px` alt.), menu `Atelier` (`37×41`). | Toques falhados em utilização móvel real (especialmente dentro do navegador interno do Instagram). |
| **Média** | Micro-tipografia abaixo de `12 px` em telemóvel | `.cover-foot` a **`9,28 px`**, `.card-category` a `10,08 px`, `.footer-base` a `10,4 px`, `.kicker`/`.specimen-id` a `11,2 px`. | Leitura difícil em ecrãs pequenos e penalização de legibilidade móvel. |
| **Baixa** | 5 elementos `<img>` sem `width`/`height` explícitos e `<h2>` vazio | 4 imagens geradas por `#product-template` + `#detail-img` sem dimensões HTML; `<h2 id="detail-title"></h2>` vazio até abrir modal. | Semântica incompleta no carregamento inicial e dependência total de CSS para reserva de proporção. |
| **Baixa** | Fotografias 2..13 das galerias sem derivado intermédio | `srcset` de `600w` só existe para 3 capas (`capa-foto-{03,08,11}.webp`). Ao percorrer a galeria em telemóvel, são pedidos os originais (`1080–1500 px`, até ~330 kB cada). | Tráfego móvel evitável ao explorar galerias longas como *Bolas Encantadas* (13 fotos). |
| **Baixa** | Higiene da raiz do repositório | `site.zip` e `NIMBUS logo Natal.jpg` não rastreados na raiz; `*.zip` ausente de `.gitignore`; `LEIA-ME.txt` desatualizado (ainda refere V4 e Netlify Drop). | Risco de inclusão acidental de binários num commit futuro e documentação interna obsoleta. |

---

## 6. Oportunidades de melhoria gráfica e direção criativa

### Conceito proposto: *«O Atelier Encantado de Impressão 3D»*
Em vez de abandonar o trabalho da Etapa 2/3, propõe-se **atualizar o registo visual** para unir a sofisticação editorial já conquistada com a energia mágica e artesanal do logótipo oficial:

1. **Tornar a magia parte da personalização (e não apenas moldura):**
   - **Simulador rápido de inscrição («Experimenta o teu nome»):** Na ficha ou página da peça, ao escrever um nome (ex.: *«Mariana»*) e escolher uma cor de filamento (Dourado, Branco Pérola, Verde Floresta, Vermelho Rubi, Rosa Brilhante), o resumo da encomenda ganha um subtil brilho dourado e atualiza instantaneamente a etiqueta da peça e a mensagem de pedido.
   - **Amostras físicas de filamento (*Swatches* com brilho metálico/seda):** Representar as cores reais de impressão 3D com pequenos discos com reflexo especular realista (simulando acabamento PLA Silk / Glitter visível nas fotografias reais das bolas).
2. **Substituir fontes de sistema por um par tipográfico *self-hosted* (WOFF2 local, ~45 kB, zero pedidos externos):**
   - **Títulos:** Uma serifa display luminosa e contemporânea (ex.: *Fraunces* ou *Cormorant Garamond* variável) que mantenha o encanto mágico sem o peso académico de *Georgia*.
   - **Interface, preços e personalização:** Uma sem-serifa geométrica/humanista limpa e moderna (ex.: *Plus Jakarta Sans* ou *DM Sans*), substituindo *Segoe UI* e eliminando por completo *Lucida Console* nos rótulos (usando versaletes/tracking na sem-serifa com muito maior elegância e legibilidade `>= 12 px`).
3. **Secção «Como ganha forma a tua peça» (3 passos visuais):**
   - Transformar ou complementar a secção *Atelier* com uma linha luminosa de filamento em 3 etapas claras: **1. Escolhe o modelo e a cor → 2. Escreve o nome ou dedicatória → 3. Impressão 3D camada a camada e envio em Portugal**, acompanhada de informação concreta de materiais e prazos.
4. **Refinamento da invocação mágica (Etapa 3.1):**
   - Reduzir a duração em navegações consecutivas na mesma sessão (`~720 ms` na 1.ª invocação → `~380 ms` nas seguintes, ou transição fluida direta com View Transitions para a página do produto), corrigir o desenho da estrela central para expansão simétrica a partir do centro e substituir `backdrop-filter` animado por opacidade pura em dispositivos móveis para manter 60 fps estáveis.

---

## 7. Análise e propostas de integração do logótipo oficial

### ADN visual extraído de `NIMBUS logo Natal.jpg` (`1920×1080`)
- **Estrutura nominativa:** Duas linhas em maiúsculas orgânicas arredondadas — **`NIMBUS`** em cima e **`3D PRINT`** em baixo (três palavras distintas, e não `Nimbus3Dprint` tudo junto).
- **Símbolos proprietários fortíssimos:**
  - **Cabeça extrusora / bico de impressão 3D (*hotend*) + tubo de filamento** em lilás-gelo (`#CDCFFF` / `#C9CDFD`), alinhado exatamente sobre o `3` — traduz imediatamente *impressão 3D*.
  - **Algarismo `3` desenhado como raio mágico + `D` em amarelo-ouro luminoso (`#F2D748`)** — traduz imediatamente *magia / encantamento* sem copiar tipografias protegidas.
  - **Elementos sazonais autónomos (versão Natal):** Dois flocos de neve em lilás-gelo (`#CCD1F7`) à direita do `S` e um gorro de Natal vermelho e branco (`#D9213B` / `#FEFEFE`) pousado sobre o `T`.
  - **Campo cromático de fundo:** Azul-índigo cósmico (`#1D1B6E`) pontuado por estrelas circulares e estrelas de quatro pontas brancas (`#FEFEFC`).

### Porque NÃO se deve colocar o `.jpg` diretamente no cabeçalho
O ficheiro atual é um painel horizontal `16:9` (`1920×1080`, 83,7 kB) com fundo opaco estrelado e margens largas. Colocado diretamente numa barra de navegação de `60–72 px` de altura, o logótipo ficaria minúsculo, ilegível e recortado num retângulo rígido de cor diferente do cabeçalho (`#1D1B6E` vs `#101d32`).

### Proposta técnica e gráfica de integração (4 peças coordenadas)

1. **Vetorização fiel em SVG modular com fundo transparente (`assets/logo-nimbus.svg`):**
   - Recriar com fidelidade vetorial o *lettering* `NIMBUS 3D PRINT`, o extrusor + filamento e o raio `3D`, separando os ornamentos natalícios num grupo `<g class="seasonal-natal">` ativável por configuração (`season: "natal" | "default"`). Assim, após o Natal (ex.: Dia da Mãe ou Páscoa), o logótipo passa automaticamente à versão anual limpa sem trocar ficheiros manualmente.
2. **três variantes responsivas a partir do mesmo SVG:**
   - **Cabeçalho (`masthead`):** Versão horizontal compacta transparente (extrusor + `NIMBUS 3D PRINT` com raio dourado, altura `38–44 px`), legível tanto em computador como a `320 px` de largura.
   - **Selo / Favicon / Ícone mobile (`assets/favicon.svg` + `apple-touch-icon.png`):** O conjunto **Extrusor + Raio `3D` dourado** sobre escudo índigo `#1D1B6E` (muito mais reconhecível a `16×16` e `32×32 px` do que o logótipo completo).
   - **Assinatura completa no Hero / Rodapé / Open Graph:** Lockup completo (com gorro e flocos ativos durante a campanha de Natal) e imagem `og-share.jpg` (`1200×630`) oficial para pré-visualização perfeita no WhatsApp e Instagram.
3. **Harmonização cromática da paleta do site com o logótipo:**
   - Integrar o **Índigo Cósmico (`#1D1B6E`)** como nota de profundidade na luz radial da capa e da secção Atelier (fundindo-se suavemente com o azul-noite `#101d32`), usar o **Ouro Luminoso (`#F2D748`)** em micro-acentos de energia/raio e o **Lilás-Gelo (`#CDCFFF`)** como subtil brilho frio de estrelas secundárias, mantendo o marfim (`#f2ecdf`) e o dourado editorial (`#dec28d`) na zona de leitura dos produtos.
4. **Motivo gráfico do filamento mágico:**
   - Evoluir os divisores e o sigilo de invocação para incorporar subtilmente o traço contínuo do filamento que sai do extrusor e as estrelas de 4 pontas do logótipo oficial, unificando logótipo, animações e interface numa só linguagem.

---

## 8. Avaliação tecnológica e recomendação de arquitetura

### As exigências das próximas etapas mudam a equação técnica
Para 4 produtos numa página única sem preços nem rotas, HTML + CSS + JS nativos com `scripts/build.py` eram a escolha certa. Porém, o plano comercial futuro exige:
- **Páginas individuais por produto** (`/produtos/arvore-encantada/`, etc.) com SEO, Open Graph individual e carregamento direto;
- **Múltiplas coleções e categorias** (na pasta de trabalho da marca já se observam linhas futuras como *Dia da Mãe*, *Páscoa*, *Casa*, *Acessórios*, *Natal*);
- **Preços, promoções, cores, personalização, quantidades, produtos relacionados e avaliações**;
- **Painel de administração visual** para gerir produtos, fotografias, preços e conteúdos mantendo **alojamento gratuito/económico no Netlify** e sem servidor de base de dados pago.

### Comparação objetiva de alternativas

| Opção arquitetural | Vantagens concretas | Riscos, custos e limitações | Adequação às Etapas 4–7 |
|---|---|---|---|
| **A. Manter SPA/Página única em HTML+JS nativo atual** | Zero alteração de *build*; zero dependências. | Impede SEO e Open Graph real por produto; `app.js` crescerá para >2 000 linhas imperativas difíceis de manter; incompatível com painel de administração limpo sem backend externo. | **Insuficiente** |
| **B. Estender `scripts/build.py` (gerador estático próprio em Python)** | Mantém apenas Python no Netlify; gera HTML estático por produto. | Templates HTML dentro de strings Python tornam-se frágeis; não otimiza automaticamente novas fotografias carregadas num painel admin (Netlify não traz pipeline de redimensionamento WebP em Python stdlib). | **Viável a curto prazo, limitada para o Painel Admin** |
| **C. Astro (SSG estático, 0 kB de framework JS no cliente) + Sveltia CMS / Decap CMS + Netlify** *(Recomendada)* | **Reaproveita quase 100% do HTML, `style.css` e JS nativo já escritos** (sem React nem Tailwind); gera páginas estáticas rápidas por produto/coleção com Open Graph e JSON-LD; otimiza automaticamente novas fotos em WebP (`mini`, `600w`, `1200w`) no *build*; permite acoplar um painel `/admin` visual gratuito ligado ao GitHub. | Introduz Node.js e `package.json` no ambiente de desenvolvimento e no *build* do Netlify (~15–25 s por deploy); exige migração organizada da estrutura de pastas (`src/pages`, `src/content`). | **Ideal e proporcional** |

### Recomendação fundamentada
- **Não adotar React, Next.js, Vue ou Tailwind CSS:** Não trazem benefício para uma montra/loja sem checkout complexo e obrigariam a reescrever desnecessariamente o CSS e o motor de animações já validados.
- **Adotar Astro em modo 100% estático (`output: "static"`) na transição para páginas individuais de produto (Etapa 5), mantendo CSS e JavaScript nativos no navegador:**
  - **Impacto no trabalho realizado:** Muito baixo — `style.css`, as animações Canvas/SVG e `createMagicInvocation` são reutilizados diretamente; `products.js` passa a coleção de ficheiros JSON/Markdown validados por esquema (`src/content/products/`), eliminando a manutenção manual de `PUBLIC_FILES` em `scripts/build.py`.
  - **Painel de Administração futuro (Etapa 7):** **Sveltia CMS** (sucessor leve, rápido e moderno compatível com Decap/Netlify CMS, um único script estático em `/admin/index.html`) autenticado com GitHub / Netlify: permite criar produtos, carregar fotografias, editar preços/promoções, cores e avaliações num formulário visual, gravando diretamente no repositório sem custos mensais de base de dados.
  - **Pedidos de encomenda sem checkout:** Combinar **Resumo de Encomenda Estruturado** (envio em 1 clique para **WhatsApp / Instagram** com mensagem formatada + **Netlify Forms** opcional como pedido por email/registo no painel Netlify).

---

## 9. Melhorias prioritárias (Necessárias vs. Sugestões Opcionais)

### A. Melhorias Necessárias (Obrigatórias para qualidade comercial e técnica)
1. **Ativar canal real de encomenda e contacto** (WhatsApp oficial e/ou Instagram oficial confirmado + pedido estruturado com os dados da peça escolhida), eliminando *«Instagram por disponibilizar.»*.
2. **Vetorizar e integrar o logótipo oficial `NIMBUS 3D PRINT`** (cabeçalho, rodapé, favicon e imagem Open Graph, com modo Natal comutável) e alinhar a paleta com os acentos do logótipo (`#1D1B6E`, `#F2D748`, `#CDCFFF`).
3. **Introduzir estrutura comercial nos cartões e fichas:** preços/desde, amostras visuais de cores, campo(s) de personalização (nome/mensagem), quantidade, dimensões/material, prazo estimado de produção e CTA *«Pedir esta peça personalizada»*.
4. **Corrigir o custo de CPU móvel na capa:** mover ou rasterizar/camadear em GPU os anéis rotativos (evitando `RecalcStyleDuration` de 45,9% em SVG), limitar o Canvas `.atelier-dust` a ~30–45 fps em mobile e remover `backdrop-filter` animado durante transições móveis.
5. **Corrigir acessibilidade e ergonomia móvel:** subir todos os textos para `>= 12 px`, garantir áreas de toque `>= 44×44 px` na navegação/filtros/rodapé, declarar `width`/`height` em todas as `<img>`, estilizar a barra de miniaturas (`scrollbar-width: thin`) e suportar gesto *swipe* na galeria.
6. **Entregar HTML estático por produto com URL próprio, Open Graph e derivados `600w` para toda a galeria**, permitindo partilha direta a partir do Instagram e WhatsApp.
7. **Limpar higiene do repositório:** adicionar `*.zip` ao `.gitignore`, retirar `site.zip` e o ficheiro bruto `NIMBUS logo Natal.jpg` da raiz (arquivando a referência original em pasta própria de marca/documentação) e atualizar `LEIA-ME.txt`.

### B. Sugestões Opcionais (Diferenciação premium adicional)
1. **Pré-visualização tipográfica interativa da inscrição:** mostrar ao cliente uma simulação elegante do nome digitado na cor de filamento escolhida (com aviso claro de que é uma pré-visualização ilustrativa).
2. **Tipografia variável *self-hosted* (WOFF2 local)** para substituir *Georgia*, *Segoe UI* e *Lucida Console* com identidade consistente em iOS, Android e Windows.
3. **Secção visual do processo de fabrico em 3 passos + fotografia real da impressora 3D em ação** (substituindo a foto repetida na secção *Atelier*).
4. **Transições entre páginas com View Transitions API**, ligando o cartão clicado à página individual do produto com continuidade espacial e menor tempo de espera em navegações repetidas.
5. **Modo sazonal por coleção** (ex.: flocos/gorro no Natal; paleta floral luminosa no Dia da Mãe; tons pastel/dourado na Páscoa).

---

## 10. Proposta de planeamento para as próximas etapas

Cada etapa abaixo é autónoma, testável na branch `development` (Deploy Preview / Branch Deploy no Netlify) e sujeita a aprovação prévia antes de avançar para `main`:

| Etapa | Nome e objetivo principal | Entregáveis concretos | Dependências do proprietário |
|---|---|---|---|
| **Etapa 4** | **Identidade Oficial NIMBUS, Tipografia & Otimização Móvel** | Vetorização fiel do logótipo oficial `NIMBUS 3D PRINT` (anual + Natal), novo favicon e `og-share.jpg`; harmonização cromática; fontes WOFF2 locais; correção da saturação de CPU móvel (de 97% para <20%), alvos `>= 44 px`, textos `>= 12 px` e limpeza de `.gitignore`. | Confirmar aprovação da vetorização do logótipo e se pretende manter modo Natal ativo agora. |
| **Etapa 5** | **Arquitetura de Loja & Páginas Individuais de Produto (Astro SSG)** | Migração limpa para geração estática Astro preservando CSS/animações; URLs `/produtos/<slug>/` com HTML pré-renderizado, Open Graph, JSON-LD, derivados WebP automáticos para todas as fotos, galeria com *swipe* e produtos relacionados. | Confirmar URL/domínio final previsto (ou subdomínio Netlify). |
| **Etapa 6** | **Configurador Comercial, Preços, Avaliações & Encomenda Assistida** | Preços e promoções, seletor visual de cores de filamento, campos de personalização (nome/mensagem) e quantidade, prazos/envio, secção de avaliações reais e botão de encomenda que gera pedido completo via WhatsApp / Instagram / Netlify Forms. | Fornecer tabela de preços, cores disponíveis por peça, URL oficial de Instagram e/ou número de WhatsApp/email de encomendas. |
| **Etapa 7** | **Painel de Administração Visual (`/admin`)** | Integração de Sveltia CMS (compatível com GitHub + Netlify) para gerir produtos, preços, promoções, cores, fotografias, coleções sazonais e avaliações sem editar código, com guia rápido de utilização. | Configurar autenticação OAuth/Netlify Identity na conta Netlify/GitHub. |

---

## 11. Capturas de ecrã da avaliação visual (Etapa 3.2)

Capturas obtidas em execução real sobre `dist/` durante esta auditoria (guardadas fora da pasta pública):

| Vista avaliada | Ficheiro | Observação principal |
|---|---|---|
| Computador (`1440×900`) — Página completa | [computador-pagina-completa.jpg](documentacao/etapa-3-2/computador-pagina-completa.jpg) | Composição editorial equilibrada, mas cabeçalho com `sinete.svg` desconectado do logótipo oficial, foto repetida em *Notas do Atelier* e rodapé sem contacto ativo. |
| Computador (`1440×900`) — Invocação mágica | [computador-invocacao.jpg](documentacao/etapa-3-2/computador-invocacao.jpg) | Rastos convergentes e sigilo dourado sobre o fundo escurecido; visível a assimetria momentânea do traço central antes de fechar a estrela. |
| Computador (`1440×900`) — Ficha de produto | [computador-ficha.jpg](documentacao/etapa-3-2/computador-ficha.jpg) | Boa leitura fotográfica, mas ausência de preço/seletores/CTA de encomenda e barra de deslocação horizontal espessa do Windows sob as miniaturas. |
| Telemóvel (`390×844`) — Página completa | [telemovel-pagina-completa.jpg](documentacao/etapa-3-2/telemovel-pagina-completa.jpg) | Grelha de 2 colunas limpa e sem transbordo, mas micro-textos (`9,28–11,2 px`) e botões compactos (`< 44 px`). |
| Telemóvel (`390×844`) — Ficha (topo) | [telemovel-ficha.jpg](documentacao/etapa-3-2/telemovel-ficha.jpg) | Fotografia e miniaturas bem enquadradas; ausência de preço imediato ou indicação de deslize tátil. |
| Telemóvel (`390×844`) — Ficha (fundo/contacto) | [telemovel-ficha-contacto.jpg](documentacao/etapa-3-2/telemovel-ficha-contacto.jpg) | Demonstra a falta de opções de cor/nome/quantidade e o encaminhamento para um contacto ainda não configurado. |
| Telemóvel (`390×844`) — Sem JavaScript | [telemovel-sem-javascript.jpg](documentacao/etapa-3-2/telemovel-sem-javascript.jpg) | Demonstra que a grelha `#products` desaparece totalmente sem JavaScript (impacto direto em indexação e pré-visualizações). |
