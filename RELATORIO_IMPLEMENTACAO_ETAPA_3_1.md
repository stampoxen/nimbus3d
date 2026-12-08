# Nimbus3Dprint — Etapa 3.1: Invocação e Revelação Mágica dos Produtos

**Branch de implementação:** `development` · **Referência anterior:** `f29fb2c` · **Destino:** ambiente de desenvolvimento (`origin/development`).

## 1. Resumo da alteração

Implementou-se uma sequência cinematográfica de invocação na abertura das fichas de produto (~780 ms) e de dissipação energética no fecho (~270–360 ms), preservando a identidade azul noturno, dourado e marfim de *O Livro do Atelier*, todas as fotografias originais, o carregamento imediato da primeira imagem e a compatibilidade com teclado e `prefers-reduced-motion`.

## 2. Arquitetura modular e sequência visual

A lógica foi encapsulada na fábrica reutilizável `createMagicInvocation({ stage, dialogEl })` em `app.js`, com interface `{ invoke, dissipate, abort, isActive }`. O mesmo controlador pode ser reutilizado na Etapa 4 em páginas individuais ou novos modos de visualização sem alterar o núcleo de efeitos.

| Fase | Janela temporal | Comportamento implementado |
|---|---:|---|
| Impulso no cartão e pré-carregamento | `0 ms` | `preload()` inicia o pedido da fotografia principal sem esperar pela animação; o cartão recebe `.is-invoking` (realce e halo dourado) e o ponto de origem é medido. |
| Véu, sigilo e convergência | `0 – 380 ms` | `#invocation-stage` (`popover="manual"`, top-layer) escurece suavemente o fundo com `.invocation-veil`, traça o sigilo geométrico original `.invocation-sigil` (anéis rotativos, duplo quadrado em estrela e estrela central) e faz convergir rastos luminosos curvos e partículas orbitais desde o cartão até ao centro. |
| Materialização e dissipação envolvente | `210 – 780 ms` | `dialog.showModal()` entra por cima do palco com `.is-materializing` (escala, luminosidade quente e véu dourado progressivo), enquanto o sigilo e as partículas restantes se dissipam à volta da janela. Ao terminar, entrega o fundo ao `dialog::backdrop` sem salto visual. |
| Sequência de fecho | `0 – 360 ms` | `.is-dissipating` contrai e dissolve a janela e o fundo em `270 ms`, enquanto uma rajada inversa de faíscas douradas e um eco circular irradiam a partir das margens reais da ficha; `dialog.close()` ocorre aos `270 ms` com retorno explícito do foco ao cartão de origem. |

**Adaptação e salvaguardas:**
- **Dispositivos móveis (`< 768 px`):** redução do número de rastos convergentes (`34` → `18`), partículas orbitais (`22` → `12`) e faíscas de fecho (`42` → `24`).
- **Cliques repetidos e interrupção rápida:** `phase` bloqueia invocações sobrepostas; premir `Escape` (intercetado no evento `cancel`) ou clicar para fechar durante a abertura cancela os temporizadores pendentes e transita diretamente para a dissipação e reposição do foco.
- **`prefers-reduced-motion: reduce`:** abertura e fecho imediatos (`0 ms`), palco oculto e foco devolvido ao cartão de origem.

## 3. Ficheiros criados e modificados

| Caminho | Alteração |
|---|---|
| `index.html` | Adicionado `#invocation-stage` (`popover="manual"`) com véu, sigilo SVG geométrico original e `<canvas class="invocation-canvas">`. |
| `style.css` | Estilos do palco de invocação, impulso `.is-invoking`, transições de `dialog::backdrop`, animações de materialização/dissipação, traçado do sigilo e ocultação em `prefers-reduced-motion: reduce`. |
| `app.js` | Adicionada a fábrica modular `createMagicInvocation`, integração em `openGallery` / `closeGallery`, pré-carregamento imediato da imagem e interceção limpa de `cancel` (`Escape`). |
| `documentacao/etapa-3-1/*.jpg` | 5 capturas da sequência em computador (`1440×900`) e telemóvel (`390×844`). Não integram `dist/`. |
| `RELATORIO_IMPLEMENTACAO_ETAPA_3_1.md` | Presente relatório. |

## 4. Validação realizada

Validação executada após a última edição sobre `dist/` (`python -I -S scripts/build.py` → **62 ficheiros públicos**), servido localmente em `127.0.0.1` e inspecionado via Chrome *headless* (CDP):

| Verificação | Resultado observado |
|---|---|
| Abertura e materialização (`1440×900`) | Aos `140 ms`: palco visível, cartão com `.is-invoking`, diálogo ainda fechado; aos `380 ms`: diálogo aberto com `.is-materializing` e sem barras de deslocação (`scrollWidth === clientWidth === 942`, `scrollHeight === clientHeight === 674`); aos `930 ms`: palco oculto, classes temporárias limpas e fotografia descodificada. |
| Fecho e retorno de foco (`1440×900`) | `.close` ativou `.is-dissipating` e `.is-closing`; após `450 ms`, diálogo fechado, palco oculto e foco devolvido ao cartão de origem. |
| Interrupção rápida (`Escape` aos `280 ms`) | Dialog fechado de forma limpa, `#invocation-stage` oculto e foco devolvido ao segundo cartão. |
| Telemóvel (`390×844`) | Sequência completa de invocação, materialização e fecho concluída sem transbordo horizontal; conteúdo do diálogo rolável verticalmente quando necessário. |
| Movimento reduzido | Com `prefers-reduced-motion: reduce`, abertura e fecho imediatos, palco sempre oculto e foco restaurado no cartão. |
| Consola e rede | **Zero** erros ou avisos de consola, **zero** exceções JavaScript e **zero** falhas de transporte. |

## 5. Problema visual detetado e corrigido durante a validação

Na primeira captura da materialização em computador (`380 ms`), `dialog[open].is-materializing::after` aplicava `transform: scale(1.04)`, provocando temporariamente barras de deslocação no `<dialog>` (`overflow: auto`). O efeito foi corrigido removendo a escala em `@keyframes veil-dissolve` (confirmado na segunda execução com `scrollWidth === clientWidth` e `scrollHeight === clientHeight`) e reforçando a visibilidade das faíscas de dissipação no fecho.

## 6. Capturas de ecrã

- [computador-invocacao-inicio.jpg](documentacao/etapa-3-1/computador-invocacao-inicio.jpg)
- [computador-invocacao-materializacao.jpg](documentacao/etapa-3-1/computador-invocacao-materializacao.jpg)
- [computador-dissipacao.jpg](documentacao/etapa-3-1/computador-dissipacao.jpg)
- [telemovel-invocacao-inicio.jpg](documentacao/etapa-3-1/telemovel-invocacao-inicio.jpg)
- [telemovel-invocacao-materializacao.jpg](documentacao/etapa-3-1/telemovel-invocacao-materializacao.jpg)
