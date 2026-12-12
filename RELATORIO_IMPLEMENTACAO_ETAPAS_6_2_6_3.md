# Relatório de Implementação — Etapas 6.2 e 6.3 (Bolas de Natal de Duas Cores e Patinhas Personalizadas)

**Projeto:** Nimbus3Dprint  
**Branch:** `development` (a partir do commit `93a058c` da Etapa 6.1.1; branch `main` inalterada em `0b8835c`)  
**Arquitetura:** Astro v6 (`output: "static"`) + Componente único modular `QuoteAssistant.astro`

---

## 1. Alterações Realizadas

### 1.1. Parte A — Bolas de Natal de Duas Cores ([`bolas-de-natal-duas-cores.json`](file:///c:/Users/João/Desktop/3D/site/src/data/products/bolas-de-natal-duas-cores.json))
- **Fotografias e modelo único**: preservada a fotografia real existente (`/assets/foto-18.webp` e respetivas derivadas), sem secção de comparação de modelos (`models: []`).
- **Tamanhos disponíveis**: adicionados *Normal — 8 cm* e *Mini — 5,5 cm* com o mesmo estilo visual de caixas compactas e nota explicativa sobre o tamanho Mini.
- **Cinco cores informativas e nota de combinação**: disponibilizadas *Branco* (`#f5f2eb`), *Dourado* (`#c9a456`), *Verde* (`#1f6f4a`), *Vermelho* (`#c93338`) e *Cinzento* (`#8e95a0`), acompanhadas da frase *«Combina duas cores à tua escolha entre as opções disponíveis.»* em [`src/pages/produtos/[slug].astro`](file:///c:/Users/João/Desktop/3D/site/src/pages/produtos/[slug].astro), mantendo as amostras da página exclusivamente informativas.
- **Secção Material**: adicionada após *Acabamentos*, com o texto oficial sobre PLA de origem renovável.
- **Assistente de orçamento com seleção de duas cores**: ativado através de `colorMode: "dual"` sem seletor de modelos, permitindo configurar nome personalizado, tamanho, **Cor principal**, **Cor secundária** independente, botão **«⇄ Inverter cores»** e quantidade de bolas iguais, impedindo e validando combinações com a mesma cor em ambos os campos.

### 1.2. Parte B — Patinhas Personalizadas ([`patinhas-personalizadas.json`](file:///c:/Users/João/Desktop/3D/site/src/data/products/patinhas-personalizadas.json))
- **Descrição comercial atualizada**: substituída por *«Dedicados aos animais de estimação, com formatos distintos para cão e gato e nome integrado na peça.»*.
- **Modelos com fundo transparente sobre `#090d1c`**:
  - Preservadas cópias integrais das imagens originais em `documentacao/backups-modelos/patinhas/` (`patinha-cao.webp` e `patinha-gato.webp`, verificadas por SHA-256).
  - Removido o fundo bege e a sombra projetada de [`patinha-cao.webp`](file:///c:/Users/João/Desktop/3D/site/public/assets/catalogo/patinhas/modelos/patinha-cao.webp) (*Mel*) e [`patinha-gato.webp`](file:///c:/Users/João/Desktop/3D/site/public/assets/catalogo/patinhas/modelos/patinha-gato.webp) (*Sky*) pelo mesmo método de canal alfa suave e descontaminação cromática da Etapa 6.1, apresentando os dois modelos lado a lado em desktop e mobile.
- **Tamanhos, cinco cores e Material**: mantidos *Normal — 8 cm* e *Mini — 5,5 cm*, expandidas as cores informativas para as cinco opções (*Branco*, *Dourado*, *Verde*, *Vermelho* e *Cinzento*) e adicionada a secção **Material** (PLA).
- **Assistente de orçamento para patinhas**: ativado com seleção visual lado a lado de *Patinha de Cão* e *Patinha de Gato* (destaque em borda dourada), campo *Nome do animal*, tamanho, cor e quantidade, permitindo combinar livremente cães e gatos no mesmo pedido.

### 1.3. Parte C — Evolução Modular do Componente Único ([`QuoteAssistant.astro`](file:///c:/Users/João/Desktop/3D/site/src/components/QuoteAssistant.astro))
- Um único componente reutilizável suporta agora declarativamente, via JSON de cada produto:
  - Produtos sem seletor de modelos (`0`/`1` modelo), com `2` modelos ou com `3` modelos.
  - Seleção de cor única (`colorMode: "single"`) ou de duas cores independentes (`colorMode: "dual"`) com inversão (`⇄ Inverter cores`) e validação automática contra cores repetidas.
  - Designações específicas por produto (*bola/bolas*, *patinha/patinhas*, *Nome personalizado*, *Nome do animal*, título unitário na mensagem e ordem dos campos).
  - Persistência independente em `sessionStorage` por slug (`nimbus_quote_v1_<slug>`), preservando sem interferência os pedidos das *Bolas de Natal Personalizadas*, *Bolas de Natal de Duas Cores* e *Patinhas Personalizadas*.

---

## 2. Validação Técnica e Funcional

- **Build Astro + `scripts/postbuild.mjs`**: `10` páginas HTML estáticas geradas em `969 ms` (`104` ficheiros públicos, `7,23 MB`, **27 fotografias originais presentes**, **0 ficheiros privados, backups ou ZIP em `dist/`**).
- **Testes automatizados em Chrome Headless (CDP) nos três assistentes**:
  - **Bolas de Natal de Duas Cores**: confirmada ausência de seletor de modelos (`hasModelGrid: false`), bloqueio e alerta de validação ao tentar escolher a mesma cor principal e secundária, inversão correta entre *Vermelho/Dourado* → *Dourado/Vermelho*, adição/duplicação/remoção de itens e geração exata da mensagem com `Cor principal`, `Cor secundária` e `Total: 3 bolas.`.
  - **Patinhas Personalizadas**: confirmados os 2 modelos transparentes lado a lado, combinação de *Patinha de Cão* (*Mel*, Normal 8 cm, Dourado, Qtd. 1) + *Patinha de Gato* (*Sky*, Mini 5,5 cm, Branco, Qtd. 2) e geração exata da mensagem com `Total: 3 patinhas.`.
  - **Bolas de Natal Personalizadas e persistência independente**: confirmado funcionamento intacto do assistente de 3 modelos e independência simultânea das três chaves de `sessionStorage` (`Andreia` | `Maria, João` | `Mel, Sky`).
  - **Responsividade (`320`, `390`, `430`, `768` e `1440 px`)**: `0` transbordos horizontais nas páginas e modais abertos, `0` imagens em falta, `0` falhas HTTP e **`0` erros JavaScript**.

---

## 3. Capturas de Ecrã (`documentacao/etapa-6-2-3/`)

- **Bolas de Natal de Duas Cores (Página e Assistente):**
  - Página (Desktop / Mobile `390 px`): [produto-bolas-duas-cores-desktop.jpg](file:///c:/Users/João/Desktop/3D/site/documentacao/etapa-6-2-3/produto-bolas-duas-cores-desktop.jpg) | [produto-bolas-duas-cores-mobile.jpg](file:///c:/Users/João/Desktop/3D/site/documentacao/etapa-6-2-3/produto-bolas-duas-cores-mobile.jpg)
  - Assistente Desktop (Configuração / Mensagem): [assistente-bolas-duas-cores-desktop-config.jpg](file:///c:/Users/João/Desktop/3D/site/documentacao/etapa-6-2-3/assistente-bolas-duas-cores-desktop-config.jpg) | [assistente-bolas-duas-cores-desktop-mensagem.jpg](file:///c:/Users/João/Desktop/3D/site/documentacao/etapa-6-2-3/assistente-bolas-duas-cores-desktop-mensagem.jpg)
  - Assistente Mobile `390 px` (Configuração / Mensagem): [assistente-bolas-duas-cores-mobile-config.jpg](file:///c:/Users/João/Desktop/3D/site/documentacao/etapa-6-2-3/assistente-bolas-duas-cores-mobile-config.jpg) | [assistente-bolas-duas-cores-mobile-mensagem.jpg](file:///c:/Users/João/Desktop/3D/site/documentacao/etapa-6-2-3/assistente-bolas-duas-cores-mobile-mensagem.jpg)
- **Patinhas Personalizadas (Página e Assistente):**
  - Página (Desktop / Mobile `390 px`): [produto-patinhas-desktop.jpg](file:///c:/Users/João/Desktop/3D/site/documentacao/etapa-6-2-3/produto-patinhas-desktop.jpg) | [produto-patinhas-mobile.jpg](file:///c:/Users/João/Desktop/3D/site/documentacao/etapa-6-2-3/produto-patinhas-mobile.jpg)
  - Assistente Desktop (Configuração / Mensagem): [assistente-patinhas-desktop-config.jpg](file:///c:/Users/João/Desktop/3D/site/documentacao/etapa-6-2-3/assistente-patinhas-desktop-config.jpg) | [assistente-patinhas-desktop-mensagem.jpg](file:///c:/Users/João/Desktop/3D/site/documentacao/etapa-6-2-3/assistente-patinhas-desktop-mensagem.jpg)
  - Assistente Mobile `390 px` (Configuração / Mensagem): [assistente-patinhas-mobile-config.jpg](file:///c:/Users/João/Desktop/3D/site/documentacao/etapa-6-2-3/assistente-patinhas-mobile-config.jpg) | [assistente-patinhas-mobile-mensagem.jpg](file:///c:/Users/João/Desktop/3D/site/documentacao/etapa-6-2-3/assistente-patinhas-mobile-mensagem.jpg)

---

## 4. Publicação Git

Alterações registadas exclusivamente na branch `development` (a partir de `93a058c`) e enviadas para `origin/development`, mantendo a branch `main` inalterada em `0b8835c`.
