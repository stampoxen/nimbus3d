# Nimbus3Dprint — Etapa 4: Implementação das Melhorias Visuais e Técnicas

**Branch de implementação:** `development` · **Referência anterior:** `3f62d6a` (+ revisão `RELATORIO_REVISAO_AVANCADA_ETAPA_3_2.md`) · **Destino:** ambiente de desenvolvimento (`origin/development`).

---

## 1. Recomendações da Etapa 3.2 implementadas

Todas as recomendações gráficas, ergonómicas, de acessibilidade e de desempenho compatíveis com as restrições desta etapa foram concretizadas:

1. **Integração fiel do logótipo oficial `NIMBUS 3D PRINT` (versão Natal e versão anual):**
   - Extração matemática de canal alfa (*color unmixing* com *smoothstep* sobre o fundo `#1C1A6D`) diretamente a partir da arte original `NIMBUS logo Natal.jpg`, preservando 100% do desenho orgânico das letras, do extrusor 3D, do raio dourado `3D`, dos flocos e do gorro natalício sem distorção vetorial artificial.
   - Criação da variante não sazonal (`assets/logo-nimbus.webp`, `428×225`, 24,9 kB) por isolamento de componentes conexos dos dois flocos e reconstrução simétrica do braço direito do `T` a partir da metade esquerda original, comutável por configuração (`CONFIG.season = "natal" | "anual"` em `products.js`).
   - Criação do selo/favicon vetorial `assets/favicon.svg` (extrusor `#CDCFFF` + raio `3D` `#F2D748` sobre escudo índigo `#1D1B6E`) e da imagem social `assets/og-nimbus.jpg` (`1200×630`) com metadados Open Graph, Twitter Card e `ItemList` JSON-LD.
   - Preservação integral da imagem original em `documentacao/marca/NIMBUS-logo-Natal-original.jpg` (e do ficheiro local de origem).
2. **Harmonização cromática e evolução para *«Atelier Encantado de Impressão 3D»*:**
   - Integração das cores oficiais do logótipo — **Índigo Cósmico (`#1D1B6E`)**, **Ouro Luminoso (`#F2D748`)** e **Lilás-Gelo (`#CDCFFF`)** — nos gradientes da capa, na secção *Atelier*, nas partículas Canvas e nos rastos de invocação, mantendo o fundo marfim (`#F4EFE4`) para leitura confortável do catálogo.
   - Substituição da terminologia académica (*Colofão*, *Gabinete de Curiosidades*, *Fig. 01*, *Volume I*) por linguagem comercial clara em português de Portugal (*Ver fotos e personalizar →*, contagem de fotos por modelo, etapas do processo 01–03).
   - Eliminação total da fonte monoespaçada datada (`Lucida Console`) nos rótulos da interface, substituída por sem-serifa moderna de sistema (`Segoe UI Variable Text` / `system-ui`) com peso 600 e dimensão mínima garantida `>= 12 px` (`0,75rem`).
   - Substituição da fotografia repetida na secção *Atelier* por `assets/capa-foto-15.webp` (pormenor exclusivo das bolas em filamento dourado *António* e *Cláudia*), acompanhada dos 3 passos do processo de fabrico.
3. **Magia funcional na ficha de produto e ligações partilháveis:**
   - Simulador interativo de personalização dentro de `#detail`: amostras visuais de cor de referência (*Bolas Encantadas*), campo para ensaiar o nome/inscrição, pré-visualização luminosa instantânea do pedido, botão **«Copiar resumo da peça»** e botão **«Copiar ligação direta da peça»** (`#peca-<id>`, com abertura automática ao visitar o endereço partilhado).
   - Suporte a gesto tátil *swipe* horizontal na galeria móvel e barra de miniaturas estilizada (`scrollbar-width: thin`).
4. **Catálogo HTML pré-renderizado e derivados `600w` completos:**
   - Os 4 cartões passaram a existir diretamente em `index.html` com dimensões explícitas (`width`/`height`) e `srcset`, garantindo visibilidade imediata mesmo com JavaScript desativado.
   - Geração de derivados intermédios `600w` (`assets/capa-*.webp`) para todas as restantes 23 fotografias das galerias (total de 26 derivados `capa-*`, mantendo os 27 originais WebP 100% intocados).
5. **Resolução da saturação de CPU móvel e problemas de acessibilidade:**
   - Separação dos anéis ornamentais da capa em dois elementos `<svg class="plate-ring">` autónomos animados diretamente na caixa HTML em compositor GPU (`will-change: transform`), eliminando o recálculo contínuo de estilos em grupos internos `<g>`.
   - Limitação da cadência do Canvas `.atelier-dust` (~30 fps em mobile, ~45 fps em desktop), remoção de `backdrop-filter` animado em ecrãs móveis, expansão simétrica da estrela central do sigilo (`.sigil-core`) e ritmo adaptativo na invocação (`~710 ms` na 1.ª abertura; `~540 ms` nas aberturas seguintes da mesma sessão).
   - Correção de 100% dos alvos interativos para `>= 44×44 px`, 100% dos textos para `>= 12 px`, `0` imagens sem `width`/`height` e adição de `*.zip` ao `.gitignore`.

---

## 2. Recomendações ainda pendentes e respetiva justificação

| Recomendação da Etapa 3.2 | Estado | Justificação objetiva |
|---|---|---|
| Migração para **Astro (SSG)** e páginas individuais `/produtos/<slug>/` | **Pendente (Etapa 5)** | Expressamente vedada pelas restrições da Etapa 4 (*«Não migrar ainda para Astro»*). Como mitigação imediata, introduziram-se âncoras diretas `#peca-<id>` e HTML pré-renderizado dos 4 produtos. |
| Painel de administração visual (**Sveltia CMS** `/admin`) | **Pendente (Etapa 7)** | Expressamente vedado nesta etapa (*«Não implementar ainda Sveltia CMS»*) e dependente da estrutura de dados de conteúdo da Etapa 5. |
| Preços reais, promoções, avaliações de clientes e canal oficial de Instagram/WhatsApp | **Pendente de dados oficiais** | Expressamente vedado inventar preços, avaliações ou contactos (*«Não inventar preços, avaliações ou contactos»*). O simulador prepara e copia o resumo completo da peça sem apresentar valores fictícios. |
| Fontes variáveis WOFF2 externas descarregadas no repositório | **Adiada opcionalmente** | Sem acesso de rede no *sandbox* de compilação e para preservar `0` dependências e carregamento instantâneo, eliminou-se `Lucida Console` e otimizou-se a pilha tipográfica nativa; o empacotamento local de WOFF2 pode ser incluído na Etapa 5 com Astro. |

---

## 3. Alterações gráficas e técnicas por ficheiro

| Caminho | Alteração realizada |
|---|---|
| `index.html` | Cabeçalho e rodapé com logótipo oficial, favicon `assets/favicon.svg`, metadados Open Graph/`ItemList` JSON-LD, anéis SVG autónomos em GPU, catálogo dos 4 produtos pré-renderizado em HTML, secção *Atelier* em 3 passos com `capa-foto-15.webp`, simulador de personalização no `<dialog>` e sigilo simétrico. |
| `style.css` | Paleta harmonizada (`#0E142D`, `#1D1B6E`, `#F2D748`, `#CDCFFF`, `#F4EFE4`), tipografia sem `Lucida Console`, mínimo `12 px`, alvos de toque `>= 44×44 px`, rotação GPU em `.plate-ring`, animações otimizadas para mobile, estilos do simulador e ajuste vertical da ficha (`733 px` sem barra de deslocação em desktop `1440×900`). |
| `app.js` | Alternância sazonal (`applyBrandSeason`), melhoria progressiva dos cartões HTML existentes, `srcset` `600w` em todas as galerias, gesto *swipe*, simulador e cópia de resumo/ligação `#peca-<id>`, invocação adaptativa e controlo de FPS no Canvas da capa. |
| `products.js` | Adicionados `CONFIG.season` (`"natal"`), `id` estável por produto, dimensões de pré-visualização, `placeholder` de inscrição e amostras de cor documentadas nas fotografias de *Bolas Encantadas* (sem preços nem contactos fictícios). |
| `scripts/build.py` | Lista pública explícita atualizada para **89 ficheiros públicos** (incluindo `favicon.svg`, `logo-nimbus.webp`, `logo-nimbus-natal.webp`, `og-nimbus.jpg` e os 26 derivados `capa-*.webp`). |
| `.gitignore` e `LEIA-ME.txt` | Exclusão explícita de `*.zip` no Git e atualização das instruções técnicas do projeto. |
| `assets/logo-nimbus*.webp`, `assets/favicon.svg`, `assets/og-nimbus.jpg`, `assets/capa-*.webp` | Variantes oficiais do logótipo (Natal, anual, favicon e Open Graph) e 23 novos derivados intermédios `600w` gerados com FFmpeg sem tocar nos 27 originais. |
| `documentacao/marca/NIMBUS-logo-Natal-original.jpg` | Cópia arquivada intacta da imagem original do logótipo oficial. |
| `documentacao/etapa-4/*.jpg` | 7 capturas de validação visual em computador e telemóvel (incluindo modo sem JavaScript). |

---

## 4. Comparação objetiva de desempenho e acessibilidade (Antes vs. Depois)

Medições efetuadas exatamente com o mesmo arnês Chrome DevTools Protocol (CDP) usado na auditoria da Etapa 3.2 (`1440×900` em computador; `390×844`, `dpr: 2` e **estrangulamento de CPU 4×** em telemóvel; entrada móvel com rede limitada a `1,2 Mbit/s` e `80 ms` de latência):

| Métrica auditada | Antes (Etapa 3.2) | Depois (Etapa 4) | Evolução verificada |
|---|---:|---:|---|
| **Ocupação da *main thread* na capa — Telemóvel CPU 4× (`TaskDuration`)** | **97,0%** | **26,9%** | **-70,1 p.p. (-72% de carga total)** |
| **Recálculo de estilos na capa — Telemóvel CPU 4× (`RecalcStyleDuration`)** | **45,9%** | **6,7%** | **-39,2 p.p. (-85% de custo de estilo)** |
| **Custo de Layout na capa — Telemóvel CPU 4× (`LayoutDuration`)** | **6,4%** | **0,0%** | **100% eliminado** |
| **Execução JS na capa — Telemóvel CPU 4× (`ScriptDuration`)** | **7,6%** | **2,5%** | **-67% (controlo de FPS do Canvas)** |
| **Ocupação da *main thread* na capa — Computador (`TaskDuration`)** | 19,3% | **11,6%** | -7,7 p.p. (`LayoutDuration = 0,0%`, `Script = 0,9%`) |
| **Textos visíveis abaixo de `12 px` em telemóvel** | 8 seletores (até `9,28 px`) | **0** | **100% resolvido** |
| **Alvos de toque fora do diálogo abaixo de `44×44 px` em telemóvel** | 11 elementos (até `16 px` alt.) | **0** | **100% resolvido** |
| **Elementos `<img>` sem atributos `width`/`height`** | 5 | **0** (página e diálogo) | **100% resolvido** |
| **Produtos visíveis com JavaScript desativado** | 0 | **4 (todos)** | **Catálogo resiliente e indexável** |
| **Metadados Open Graph + JSON-LD estruturado** | Ausentes (`false`) | **Presentes (`true`)** | Partilha social preparada |
| **Fotografias de galeria com derivado `600w` responsivo** | 3 / 27 | **27 / 27** (`26 capa-*` + `arvore-05`) | Poupança substancial ao percorrer galerias em mobile |
| **Integridade dos 27 originais WebP (SHA-256 `assets/` vs `dist/`)** | 27 íntegros | **27 íntegros (0 divergências)** | Totalmente preservados |
| **Erros/avisos de consola e falhas de rede** | 0 | **0** | Execução limpa |

*(Nota sobre o peso inicial em rede móvel `1,2 Mbit/s`: o conteúdo transferido na entrada passou de ~326 kB para ~388 kB — `10` ficheiros, LCP `1,94 s`, `load` `2,87 s` — devido à inclusão da variante de alta definição do logótipo oficial `logo-nimbus-natal.webp` de 33 kB e do HTML pré-renderizado dos 4 cartões).*

---

## 5. Nova avaliação crítica de 0 a 10 (mesmos critérios da Etapa 3.2)

| Área avaliada | Etapa 3.2 | Etapa 4 | Fundamentação da evolução e margem restante |
|---|---:|---:|---|
| **1. Qualidade gráfica e direção artística** | 7,5 | **8,8** | Forte coesão entre índigo cósmico, ouro e marfim; fotografia exclusiva em filamento dourado na secção *Atelier* e remoção de arcaísmos editoriais. |
| **2. Identidade visual e integração do logótipo oficial** | 3,0 | **9,0** | Logótipo oficial integrado fielmente no cabeçalho, rodapé e Open Graph, com variante anual pronta (`CONFIG.season`) e favicon vetorial alinhado. Só não atinge 10 por a origem ser um raster JPEG (ver Secção 6). |
| **3. Qualidade das animações existentes** | 7,5 | **8,8** | Mantêm o encanto visual (partículas ouro/lilás-gelo, anéis, sinete em filamento) com fração do custo de CPU. |
| **4. Experiência mágica de abertura e fecho dos produtos** | 8,0 | **8,9** | Estrela central simétrica, partículas em ouro e lilás-gelo, ausência total de barras de deslocação em desktop (`733 === 733 px`) e abertura repetida mais ágil (`~540 ms`). |
| **5. Impacto visual da página inicial** | 7,8 | **8,9** | Presença imediata da marca oficial `NIMBUS 3D PRINT`, dupla chamada à ação clara e contraste cromático mais rico. |
| **6. Tipografia, cores, espaçamentos e composição** | 6,8 | **8,5** | Fim de `Lucida Console` e de textos `< 12 px`; excelente hierarquia. Subirá ainda mais quando forem empacotadas fontes WOFF2 dedicadas na Etapa 5. |
| **7. Aparência de loja online profissional** | 3,5 | **6,8** | Cartões com ação explícita, contagem de fotos, cores, simulador de inscrição e cópia de resumo/ligação aproximam muito a experiência de uma loja personalizada. Continua limitada pela ausência de preços reais, páginas próprias e canal de encomenda ativo. |
| **8. Experiência de navegação em computador e telemóvel** | 6,8 | **8,8** | Todos os alvos `>= 44×44 px`, zero transbordo entre `320 px` e `1440 px`, *swipe* tátil na galeria, barra fina nas miniaturas e âncoras `#peca-<id>`. |
| **9. Rapidez, fluidez e desempenho** | 7,2 | **9,0** | Queda de `97,0%` para `26,9%` na ocupação de CPU móvel 4×, `0,0%` de layout contínuo e derivados `600w` em todas as galerias. |
| **10. Acessibilidade** | 7,4 | **9,0** | Alvos de toque, dimensões de texto, dimensões de imagem, semântica de cabeçalhos, teclado, retorno de foco e `prefers-reduced-motion` validados. Falta ainda ensaio com leitores de ecrã reais (VoiceOver/TalkBack). |
| **11. Organização, manutenção e escalabilidade do código** | 6,2 | **7,4** | Código modularizado e cartões pré-renderizados, mas mantém-se numa arquitetura de página única até à migração planeada para Astro na Etapa 5. |
| **12. Preparação para futuras funcionalidades comerciais** | 4,8 | **7,8** | Identificadores estáveis (`id`), estrutura de amostras (`swatches`), simulador de inscrição e ligações partilháveis prontos para alimentar rotas estáticas no Astro. |

**Nova média global ponderada:** **8,5 / 10** *(subida de +2,1 pontos face aos 6,4 / 10 da Etapa 3.2)*.

---

## 6. Limitações encontradas

1. **Origem raster do logótipo oficial (`NIMBUS logo Natal.jpg`):** Como o ficheiro fornecido é um JPEG `1920×1080` com *lettering* orgânico desenhado à mão, uma vetorização automática por curvas aproximadas alteraria visivelmente os contornos originais das letras `NIMBUS / PRINT`. Optou-se, em cumprimento estrito das instruções, por extrair matematicamente o canal alfa em WebP transparente de alta densidade (`460×224` e `428×225`, nítidos até ecrãs Retina 2×/3×) e usar SVG vetorial puro apenas no ícone geométrico `assets/favicon.svg`, preservando o ficheiro original intacto. Se existir o ficheiro fonte vetorial (`.ai` / `.svg` / `.eps`) do designer do logótipo, poderá substituir diretamente os WebP sem alterar o layout.
2. **Canal de contacto externo ainda por preencher (`CONFIG.instagram: ""`):** Mantido vazio para não introduzir dados fictícios; assim que o URL oficial de Instagram e/ou número de WhatsApp forem indicados, a ligação fica ativa imediatamente.
3. **Validação em dispositivos físicos:** Os testes foram realizados em Chrome real automatizado via CDP (incluindo emulação móvel tátil e CPU 4×), faltando validação humana em iOS Safari físico e no navegador interno da aplicação Instagram.

---

## 7. Recomendações para a Etapa 5

1. **Migrar a geração de páginas para Astro (SSG estático compatível com Netlify)** reaproveitando integralmente o `style.css` e o motor de animações/personalização desta Etapa 4, gerando rotas estáticas `/produtos/<slug>/` com Open Graph individual por peça.
2. **Fornecer antes ou durante a Etapa 5 os dados comerciais reais da marca:** URL oficial de Instagram, contacto WhatsApp (se aplicável) e tabela de preços base ou intervalos (*«Desde X €»*) para os 4 produtos atuais.
3. **Empacotar localmente um par de fontes WOFF2 leves** na estrutura Astro para uniformizar a tipografia entre Windows, iOS e Android sem depender de CDNs externas.

---

## 8. Capturas de ecrã da Etapa 4

- [computador-capa.jpg](documentacao/etapa-4/computador-capa.jpg) — Capa com logótipo oficial `NIMBUS 3D PRINT`, paleta índigo/ouro/lilás-gelo e dupla ação.
- [computador-pagina-completa.jpg](documentacao/etapa-4/computador-pagina-completa.jpg) — Vista integral em computador (`1440×900`) com cartões comerciais e nova secção *Atelier* em 3 passos.
- [computador-invocacao.jpg](documentacao/etapa-4/computador-invocacao.jpg) — Sequência de invocação otimizada com estrela central simétrica e partículas ouro/lilás-gelo.
- [computador-ficha-personalizacao.jpg](documentacao/etapa-4/computador-ficha-personalizacao.jpg) — Ficha *Bolas Encantadas* com amostras de cor numa linha, simulador de inscrição ativo e zero barras de deslocação verticais no diálogo.
- [telemovel-pagina-completa.jpg](documentacao/etapa-4/telemovel-pagina-completa.jpg) — Vista móvel (`390×844`) com alvos `>= 44 px` e tipografia `>= 12 px`.
- [telemovel-ficha.jpg](documentacao/etapa-4/telemovel-ficha.jpg) — Ficha móvel com derivado `600w` e suporte a deslize horizontal (*swipe*).
- [telemovel-sem-javascript.jpg](documentacao/etapa-4/telemovel-sem-javascript.jpg) — Catálogo pré-renderizado visível mesmo com JavaScript desativado.
