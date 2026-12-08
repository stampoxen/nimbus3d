# Nimbus3Dprint — Etapa 3: Experiência Visual Mágica e Cinematográfica

**Branch de implementação:** `development` · **Referência sincronizada anterior:** `8d485bf9e7c1f50c5fb8be69997f462482f0cfbf` · **Destino:** ambiente de desenvolvimento (`origin/development`).

## 1. Estado da sincronização inicial

Antes de iniciar a Etapa 3, foi executado `git fetch origin` e confirmada a divergência de 1 commit entre o `development` local (`0aae7f9`) e `origin/development` (`8d485bf`, com a correção em `scripts/build.py` efetuada no GitHub). Verificou-se por comparação direta (`git hash-object` / `git diff origin/development` / SHA-256 `6D09A8D84AA49733ADF4A48D3E7E942D2E647B6EF72029F2F55CA9959F71545E`) que o ficheiro `scripts/build.py` em *stage* local era integralmente idêntico ao de `origin/development`.

Após limpar a entrada redundante no índice local, foi executada a sincronização por *fast-forward* (`git merge --ff-only origin/development`), alinhando `development` com `8d485bf` sem perda de código, preservando `site.zip` fora do controlo de versões e mantendo a branch `main` intacta (`0b8835c`). A compilação pós-sincronização (`python -I -S scripts/build.py`) concluiu com 62 ficheiros públicos.

## 2. Resumo da implementação

A Etapa 3 eleva a linguagem editorial *O Livro do Atelier* para uma experiência visual mais imersiva e cinematográfica, mantendo a sobriedade da paleta azul noturno, dourado e marfim, as tipografias do sistema, os quatro produtos, as 27 fotografias originais e os respetivos derivados. Os efeitos foram construídos exclusivamente com HTML, CSS, SVG e Canvas 2D nativos, sem dependências externas, sem atrasar a primeira pintura da fotografia principal e sem comprometer a evolução futura para fichas individuais e catálogo comercial.

## 3. Decisões gráficas e respetivas justificações

- **Capa luminosa sem bloqueio do conteúdo inicial.** Em vez de um ecrã de pré-carregamento ou ocultação da imagem principal, a entrada cinematográfica anima apenas a tipografia e os traços ornamentais da capa enquanto a fotografia da *Árvore Encantada* permanece visível desde o primeiro instante, preservando o LCP.
- **Atmosfera de atelier em camada dedicada.** As partículas douradas e pequenas estrelas de quatro pontas residem num `<canvas>` restrito à secção `.cover`, pausado automaticamente por `IntersectionObserver` quando sai do ecrã, quando o diálogo está aberto ou quando o separador fica oculto.
- **Gravura astrolábica original.** Os círculos mágicos da capa evoluíram com dois anéis ornamentais em contra-rotação lenta e estrelas cintilantes fora de fase, reforçando a temática de fantasia sem recorrer a símbolos de franquias terceiras.
- **Sinete desenhado como filamento na abertura do Capítulo I.** Concretizou-se a proposta deixada na Etapa 2: ao entrar na secção da coleção, o sinete do atelier desenha as suas três camadas sobrepostas e a estrela superior através de `stroke-dashoffset`.
- **Iluminação tátil e discrição no ponteiro.** Em dispositivos com ponteiro fino (`hover: hover` e `pointer: fine`), os cartões ganham foco luminoso dourado que acompanha o ponteiro, reflexo diagonal em folha dourada e rasto discreto de faíscas num `<canvas>` cujo ciclo de animação se encerra automaticamente quando o cursor pára.
- **Preparação comercial preservada.** As melhorias aplicadas sobre `.product`, `.specimen` e `#detail` mantêm intacta a estrutura de `.card-caption` e `.entry`, permitindo acrescentar preços, seletores de cor, personalização e quantidades na Etapa 4 sem refazer o sistema visual.

## 4. Efeitos e animações implementados

| Elemento / Zona | Comportamento implementado | Controlo e salvaguardas |
|---|---|---|
| Entrada na capa | Elevação escalonada de `.cover-copy` e aparecimento das linhas ornamentais `.plate-lines`. | Fotografia `.arch img` mantém `opacity: 1`; desativado em `prefers-reduced-motion: reduce`. |
| Poeira dourada e estrelas | `<canvas class="atelier-dust">` com partículas ascendentes suaves e estrelas de 4 pontas cintilantes. | Densidade reduzida em ecrãs estreitos (`< 768 px`); pausado fora de vista, em segundo plano ou com diálogo aberto. |
| Círculos mágicos e levitação | Rotação contínua lenta (`.ring-outer` 68 s horário, `.ring-inner` 52 s anti-horário), estrelas a cintilar e levitação suave de `.arch` (6,5 s). | Apenas `transform`/`opacity`; pausado via `body.page-paused` quando oculto ou em modal. |
| Cabeçalho e leitura | Cabeçalho translúcido com `backdrop-filter`, sombra progressiva após scroll (`body.is-scrolled`), sublinhado animado na navegação e fio dourado de progresso (`.scroll-progress`). | Fio de progresso escalado por `transform: scaleX(...)` num único `requestAnimationFrame` de scroll. |
| Parallax moderado | Separação de profundidade entre `.plate-lines` e `.frontispiece` na capa e deslocamento suave em `.study-photo img` no atelier. | Ativo apenas em larguras `>= 48rem` e sem redução de movimento; desativado em telemóvel. |
| Capítulo I e sinete | Revelação progressiva em scroll (`.reveal`), entrada escalonada dos cartões na filtragem (`.card-enter`) e desenho vetorial do sinete (`.chapter-crest`). | Classe `html.js-motion` só é aplicada com suporte de `IntersectionObserver`; fallback visível imediato. |
| Cartões e galeria | Foco radial dourado (`--mx`/`--my`), reflexo diagonal, zoom subtil na miniatura de capa, entrada suave de `dialog[open]` e transição de fotografia. | Efeitos de ponteiro limitados a `(hover: hover) and (pointer: fine)`. |
| Rasto do cursor | `<canvas class="cursor-trail">` dinâmico com até 24 faíscas douradas de curta duração. | Criado apenas em rato com ponteiro fino; termina o loop assim que não há faíscas ativas. |

## 5. Ficheiros criados e modificados

| Caminho | Alteração |
|---|---|
| `index.html` | Adicionados `.scroll-progress`, `<canvas class="atelier-dust">`, grupos animados no SVG da capa (`.ring-outer`, `.ring-inner`, `.plate-stars`), `.chapter-crest` e `.reveal` em `.study`. |
| `style.css` | Estilos e animações GPU para entrada da capa, anéis rotativos, levitação, iluminação, progresso de scroll, sinete por traçado, cartões, diálogo, `.cursor-trail`, pausa e `prefers-reduced-motion: reduce`. |
| `app.js` | Gestão centralizada de movimento/visibilidade (`syncMotionLoops`), observadores de revelação, progresso e parallax moderado, motor Canvas 2D da capa, foco luminoso nos cartões e rasto discreto de cursor. |
| `documentacao/etapa-3/*.jpg` | 7 capturas representativas da nova interface (computador e telemóvel). Não integram a compilação pública. |
| `RELATORIO_IMPLEMENTACAO_ETAPA_3.md` | Presente relatório de implementação. |

Não foram alterados `products.js`, `scripts/build.py`, `netlify.toml`, `assets/` nem as 27 fotografias originais.

## 6. Testes realizados e resultados

Validação executada após a última edição sobre a pasta compilada `dist/`, servida localmente por HTTP em `127.0.0.1` e inspecionada com Google Chrome em modo *headless* através do Chrome DevTools Protocol (CDP), além da verificação direta da compilação em Python 3.10.6 (`python -I -S scripts/build.py`).

| Teste | Resultado observado |
|---|---|
| Compilação e integridade | `python -I -S scripts/build.py` gerou **62 ficheiros públicos** em `dist/` sem erros. Todos os **27 originais** em `assets/` e `dist/assets/` coincidem por SHA-256 (`0` divergências). |
| Isolamento da pasta pública | Pedidos diretos a `RELATORIO_IMPLEMENTACAO_ETAPA_2.md`, `scripts/build.py`, `netlify.toml` e `LEIA-ME.txt` devolveram **HTTP 404**. |
| Consola e rede | **Zero** erros ou avisos de consola, **zero** exceções JavaScript e **zero** falhas de carregamento. |
| Matriz de resoluções | Testados `320×568`, `360×800`, `390×844`, `768×1024`, `1024×768` e `1440×900`: `scrollWidth === clientWidth` (zero transbordo horizontal), sem sobreposição entre logótipo e navegação; grelha em **2 colunas** até `768 px` e **4 colunas** a `1024` e `1440 px`. |
| Animações e efeitos em execução | `.atelier-dust` alterou píxeis entre amostras consecutivas; `15` animações Web/CSS ativas na vista inicial (incluindo `.ring-outer` e `.arch`); `.cursor-trail` criado após movimento de rato; scroll ativou `is-scrolled`, `.chapter-head.visible`, cartões visíveis, `.atelier-copy.visible` e `.study.visible`. |
| Filtros, galerias e teclado | Contagens: Todos `4`, Árvores `2`, Bolas `1`, Animais `1`. Testadas as 4 galerias (`9 / 13 / 2 / 3` miniaturas), navegação circular (`#prev` e `#next`), fecho com `Escape` e retorno do foco ao cartão de origem nas 4 fichas. |
| Modo de movimento reduzido | Com `prefers-reduced-motion: reduce` ativo antes do carregamento: **0 animações ativas**, `.atelier-dust` oculta (`display: none`), `.cursor-trail` ausente e todos os blocos `.reveal` imediatamente visíveis (`opacity: 1`). |

## 7. Comparação de desempenho com a Etapa 2

Ensaio executado nas mesmas condições laboratoriais registadas na Etapa 2 (`390×844`, escala `1`, cache HTTP desativada, `80 ms` de latência, `1,2 Mbit/s` de descarga e `0,75 Mbit/s` de envio em `127.0.0.1`, seguido da abertura de «Bolas Encantadas»). Trata-se de uma medição unitária local para comparação relativa, não de métricas de utilizadores reais.

| Medida | Etapa 2 | Etapa 3 | Variação |
|---|---:|---:|---|
| Conteúdo servido na entrada | 311 405 B | 325 905 B | +14 500 B (+4,7%, código HTML/CSS/JS) |
| LCP observado | 1,652 s | 1,512 s | -0,140 s |
| Evento `load` concluído | 2,411 s | 2,460 s | +0,049 s |
| Conteúdo adicional ao abrir «Bolas Encantadas» | 54 962 B | 54 962 B | 0 B (13 miniaturas) |
| Descodificação da 1.ª fotografia da ficha | 27,1 ms | 22,3 ms | -4,8 ms |

## 8. Capturas de ecrã

As capturas foram geradas diretamente sobre `dist/` e inspecionadas visualmente:

| Vista | Ficheiro |
|---|---|
| Computador (`1440×900`) — Capa | [computador-capa.jpg](documentacao/etapa-3/computador-capa.jpg) |
| Computador (`1440×900`) — Capítulo I | [computador-capitulo.jpg](documentacao/etapa-3/computador-capitulo.jpg) |
| Computador (`1440×900`) — Atelier e Colofão | [computador-atelier.jpg](documentacao/etapa-3/computador-atelier.jpg) |
| Computador (`1440×900`) — Galeria | [computador-galeria.jpg](documentacao/etapa-3/computador-galeria.jpg) |
| Telemóvel (`390×844`) — Capa | [telemovel-capa.jpg](documentacao/etapa-3/telemovel-capa.jpg) |
| Telemóvel (`390×844`) — Capítulo I | [telemovel-capitulo.jpg](documentacao/etapa-3/telemovel-capitulo.jpg) |
| Telemóvel (`390×844`) — Galeria | [telemovel-galeria.jpg](documentacao/etapa-3/telemovel-galeria.jpg) |

## 9. Problemas encontrados e corrigidos

- **Colisão de `transform` na animação de entrada da gravura da capa:** inicialmente, `@keyframes plate-arrive` definia `transform: none` no estado final (`fill-mode: both`), o que teria anulado o parallax `--cover-shift` em `.plate-lines`. A animação foi ajustada para animar apenas `opacity`, preservando a composição independente do deslocamento parallax em `.plate-lines`.
- **Reinicialização desnecessária do Canvas da capa ao redimensionar:** `setupDustCanvas()` passou a verificar se largura e altura inteiras da `.cover` se mantêm antes de recriar as partículas, evitando reinícios visuais em pequenas variações de altura de barra móvel.

## 10. Limitações identificadas

- Os ensaios foram efetuados em ambiente Windows com Chrome *headless*; não houve validação física em iPhone/Android, Safari, navegador interno do Instagram nem com leitores de ecrã.
- `CONFIG.instagram` mantém-se vazio em `products.js`, pelo que o rodapé continua a apresentar a nota de indisponibilidade sem ligação externa ativa.
- O ficheiro local `site.zip` permanece na raiz como ficheiro não rastreado (fora do Git e fora de `dist/`).

## 11. Recomendações para a Etapa 4

1. **Definir o perfil oficial de contacto (`CONFIG.instagram`)** e um encaminhamento claro por peça (por exemplo, pré-identificando o nome da peça e opções escolhidas na secção de contacto ou mensagem assistida).
2. **Centralizar o esquema de produto em `products.js` (ou ficheiro estruturado equivalente)** para suportar páginas individuais de produto, preço base, variantes de cor com amostras visuais, campos de personalização e quantidades sem duplicar marcação HTML.
3. **Preservar os derivados e identificadores estáveis (`Fig. 01` / slugs)** para gerar rotas partilháveis com metadados Open Graph e pré-visualização social por peça, mantendo os efeitos visuais desta etapa como camada progressiva leve.
