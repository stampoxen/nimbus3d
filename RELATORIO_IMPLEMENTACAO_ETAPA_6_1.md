# Relatório de Implementação — Etapa 6.1 (Bolas de Natal Personalizadas e Assistente de Orçamento)

**Projeto:** Nimbus3Dprint  
**Branch:** `development` (a partir do commit `104aeaa` da Etapa 5.3; branch `main` inalterada em `0b8835c`)  
**Arquitetura:** Astro v6 (`output: "static"`) + CSS e JavaScript nativo modular, sem novas dependências

---

## 1. Alterações Realizadas

### 1.1. Fotografias, Título, Descrição, Cores e Material das Bolas de Natal Personalizadas
- **Fotografia principal e capa («Andreia»)** ([`src/data/products/bolas-de-natal-personalizadas.json`](file:///c:/Users/João/Desktop/3D/site/src/data/products/bolas-de-natal-personalizadas.json)): definida `public/assets/foto-13.webp` (`capa-foto-13.webp` / `mini-foto-13.webp`) como imagem de capa no catálogo e primeira fotografia da galeria individual, mantendo as restantes 11 fotografias reais sem qualquer duplicação (`12` fotografias únicas no total).
- **Galeria simplificada** ([`src/components/ProductGallery.astro`](file:///c:/Users/João/Desktop/3D/site/src/components/ProductGallery.astro)): eliminada a opção `↗` de abrir a fotografia original em separado/dimensão superior, preservando setas, miniaturas, contador, navegação por teclado (suspensa automaticamente quando o modal está aberto) e swipe tátil.
- **Título numa linha e nova descrição** ([`src/pages/produtos/[slug].astro`](file:///c:/Users/João/Desktop/3D/site/src/pages/produtos/[slug].astro), [`src/styles/global.css`](file:///c:/Users/João/Desktop/3D/site/src/styles/global.css)): ajustada a escala tipográfica responsiva de `Bolas de Natal Personalizadas` para manter uma única linha legível em `320`, `390`, `430`, `768` e `1440 px`, e atualizada a descrição comercial para o texto oficial definido.
- **Modelos com fundo transparente sobre `#090d1c`**:
  - Preservadas cópias integrais das três imagens originais com fundo bege em `documentacao/backups-modelos/bolas-personalizadas/` (validadas por SHA-256).
  - Removido o fundo bege e a sombra projetada de `bola-modelo-1.webp` (*Estrelas e Flocos — Carlos*), `bola-modelo-2.webp` (*Rena Encantada — Anita*) e `bola-modelo-3.webp` (*Flocos de Neve — Afonso*) com rampa suave de canal alfa e descontaminação cromática nas bordas, preservando 100% do desenho branco, recortes interiores e textura das peças sobre o fundo azul-noturno `#090d1c`.
- **Cinco cores informativas**: *Branco*, *Dourado*, *Verde*, *Vermelho* e *Cinzento* (`#8e95a0`), apresentadas em amostras circulares puramente informativas (sem filtrar a galeria).
- **Secção Material**: adicionada imediatamente após *Acabamentos*, em formato compacto sem caixas adicionais, com o texto oficial sobre PLA de origem renovável.

### 1.2. Assistente Modular de Pedido de Orçamento (`QuoteAssistant.astro`)
- **Secção comercial na página do produto** ([`src/components/QuoteAssistant.astro`](file:///c:/Users/João/Desktop/3D/site/src/components/QuoteAssistant.astro)): bloco *«Cria o teu pedido»*, descrição explicativa, botão dourado *«Personalizar pedido e pedir orçamento ↗»* e nota *«Sem compromisso de compra.»*.
- **Modal com identidade Nimbus3Dprint**: `<dialog>` nativo acessível em azul-noturno `#090d1c` / `#151c31` com destaques dourados `#e8c77d`, ocupando o ecrã completo em dispositivos móveis (`<= 760 px`) para facilitar pedidos com várias bolas.
- **Configuração e gestão completa do pedido**:
  - Seleção visual lado a lado dos 3 modelos reais em branco (com destaque em borda dourada), campo de nome personalizado, seleção de tamanho (*Normal — 8 cm* / *Mini — 5,5 cm*), 5 amostras selecionáveis de cor e controlo de quantidade inteira positiva para bolas iguais.
  - Ações para **Adicionar outra bola**, **Duplicar** uma configuração existente, **Remover** itens, editar qualquer campo a qualquer momento e consultar em tempo real a quantidade total.
  - Persistência temporária automática em `sessionStorage` durante a mesma visita ao fechar/reabrir o modal ou recarregar a página.
  - Validação rigorosa que impede copiar ou enviar pedidos com nome por preencher ou quantidade inválida, destacando e focando o campo em falta.
- **Geração automática da mensagem (*«A tua mensagem»*)**: área sempre visível na parte inferior do modal, atualizada instantaneamente em cada alteração com numeração, características de cada grupo, totalização automática (*1 bola* / *N bolas*) e pedido de valor e prazo de entrega (sem cálculo de preços).
- **Arquitetura reutilizável**: todas as opções (modelos, tamanhos, cores, rótulos singular/plural, campo de personalização e texto introdutório) são lidas dinamicamente dos dados JSON de cada produto. Nesta etapa, encontra-se ativado exclusivamente em `bolas-de-natal-personalizadas.json`, mantendo os restantes produtos inalterados.

---

## 2. Funcionamento da Integração com o Instagram

Centralizado em [`src/data/site.json`](file:///c:/Users/João/Desktop/3D/site/src/data/site.json) e [`src/lib/catalog.js`](file:///c:/Users/João/Desktop/3D/site/src/lib/catalog.js):

1. **Resolução centralizada do endereço direto**: `getSiteConfig()` lê `instagramUsername` (ou extrai automaticamente o utilizador de `instagramUrl`, quando definido) e gera a ligação direta oficial de mensagens `https://ig.me/m/USERNAME`.
2. **Estado atual (Instagram oficial ainda não configurado)**: ambos os campos permanecem vazios (`""`) sem inventar utilizadores. O botão **«Copiar mensagem»** funciona como ação principal (com fallback automático de seleção manual caso o navegador restrinja a Clipboard API), enquanto o botão **«Enviar pedido de orçamento pelo Instagram»** permanece desativado como `<button>` nativo (sem gerar ligações vazias ou inválidas), acompanhado de nota explicativa clara.
3. **Quando configurado**: ao introduzir `instagramUsername` em `src/data/site.json`, o botão **«Enviar pedido de orçamento pelo Instagram»** ativa-se automaticamente — valida o pedido, copia a mensagem para a área de transferência, abre `https://ig.me/m/USERNAME` num novo separador e instrui o cliente a colar e enviar a mensagem.

---

## 3. Testes e Validação Técnica

- **Build Astro + `scripts/postbuild.mjs`**: `10` páginas HTML estáticas geradas em `841 ms` (`103` ficheiros públicos, `6,62 MB`, **27 fotografias originais intactas**, **0 ficheiros privados, backups ou ZIP em `dist/`**).
- **Validação funcional automatizada em Chrome Headless (CDP)**:
  - Capa do catálogo e 1.ª foto da galeria confirmadas como `foto-13.webp` (*Andreia*), `12` fotos únicas sem duplicados e `0` links de abertura da foto original em separado.
  - Título `Bolas de Natal Personalizadas` confirmado numa única linha (`lines: 1`, `overflow: false`) em `320`, `390`, `430`, `768` e `1440 px`.
  - Testados e aprovados: pedido de 1 bola (`Total: 1 bola.`), várias bolas iguais (`Quantidade: 3` → `3 bolas`), várias bolas diferentes com duplicação, edição e remoção (`Maria` + `João` x2 + `Sofia` → `Total: 4 bolas.`), bloqueio de campos incompletos, cópia da mensagem, persistência em `sessionStorage`, abertura/fecho por botão e tecla `Escape`, responsividade do modal em `320`, `390`, `430`, `768` e `1440 px`, integridade dos outros 4 produtos publicados e **`0` erros JavaScript ou falhas HTTP**.

---

## 4. Capturas de Ecrã (`documentacao/etapa-6-1/`)

- **Catálogo (nova capa «Andreia»):** [catalogo-colecao-capa-andreia-desktop.jpg](file:///c:/Users/João/Desktop/3D/site/documentacao/etapa-6-1/catalogo-colecao-capa-andreia-desktop.jpg)
- **Página Bolas de Natal Personalizadas:**
  - Desktop (`1440 px`): [produto-bolas-desktop.jpg](file:///c:/Users/João/Desktop/3D/site/documentacao/etapa-6-1/produto-bolas-desktop.jpg)
  - Mobile (`390 px` e `320 px`): [produto-bolas-mobile-390.jpg](file:///c:/Users/João/Desktop/3D/site/documentacao/etapa-6-1/produto-bolas-mobile-390.jpg) | [produto-bolas-mobile-320.jpg](file:///c:/Users/João/Desktop/3D/site/documentacao/etapa-6-1/produto-bolas-mobile-320.jpg)
- **Assistente de Orçamento (pedido com 3 modelos/configurações diferentes — 4 bolas no total):**
  - Desktop (configuração e mensagem gerada): [assistente-orcamento-desktop-config.jpg](file:///c:/Users/João/Desktop/3D/site/documentacao/etapa-6-1/assistente-orcamento-desktop-config.jpg) | [assistente-orcamento-desktop-mensagem.jpg](file:///c:/Users/João/Desktop/3D/site/documentacao/etapa-6-1/assistente-orcamento-desktop-mensagem.jpg)
  - Mobile `390 px` (configuração e mensagem gerada): [assistente-orcamento-mobile-390-config.jpg](file:///c:/Users/João/Desktop/3D/site/documentacao/etapa-6-1/assistente-orcamento-mobile-390-config.jpg) | [assistente-orcamento-mobile-390-mensagem.jpg](file:///c:/Users/João/Desktop/3D/site/documentacao/etapa-6-1/assistente-orcamento-mobile-390-mensagem.jpg)

---

## 5. Limitações Identificadas

- O Instagram não permite pré-preencher nem submeter mensagens automaticamente através de URL sem intervenção do utilizador; por isso, o fluxo copia automaticamente o texto formatado e orienta claramente o cliente a colá-lo na conversa aberta via `https://ig.me/m/USERNAME`.
- O envio direto para o Instagram aguarda apenas a introdução do `instagramUsername` oficial em `src/data/site.json`, mantendo entretanto a configuração e cópia integralmente operacionais.
