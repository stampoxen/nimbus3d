# Nimbus3Dprint — Relatório de análise técnica da V4

**Etapa 0 · 8 de dezembro de 2026**

## 1. Resumo executivo

**Recomendo melhorar a V4, mantendo HTML, CSS e JavaScript nesta fase.** A base é pequena, as fotografias são reais, os 27 ficheiros de imagem estão íntegros e o site pode ser alojado como conteúdo estático no Netlify. O principal obstáculo à qualidade da montra é mais imediato do que a escolha de tecnologia: **quem encontra uma peça de que gosta chega a uma secção de contacto sem ligação funcional para o Instagram.**

As três prioridades são:

1. **Completar o percurso entre produto e contacto.** Configurar o perfil oficial e tornar explícito como pedir uma personalização.
2. **Melhorar a experiência fotográfica em telemóvel.** A fotografia de abertura pesa apenas 65,6 kB; a maior oportunidade está nas galerias, que usam fotografias de resolução integral até para miniaturas de 46 × 55 píxeis.
3. **Dar a cada peça uma presença partilhável.** Hoje os produtos só existem na página depois de o JavaScript correr. Nenhum tem um endereço que a marca possa enviar a um cliente ou associar a uma publicação específica.

**Estado do entregável:** a auditoria está concluída e o relatório integral consta abaixo. `RELATORIO_ANALISE_TECNICA_NIMBUS.md` **não foi criado na raiz**, porque o agente está em modo de planeamento, sem permissão de escrita nessa pasta. Para materializar o relatório no local pedido, é necessário mudar para um agente com escrita. Essa mudança não implica aprovar a Etapa 1. Não alterei ficheiros do site, não instalei dependências e não publiquei o projeto.

## 2. Estado atual do website

A V4 é uma montra de página única da coleção **Natal Encantado**. O visitante encontra uma peça em destaque, quatro cartões de produto, filtros por categoria, galerias num diálogo, uma apresentação do atelier e uma secção de contacto. Não existem preços, carrinho, pagamentos ou painel de administração, em conformidade com o objetivo atual.

| Produto | Categoria | Fotografias | Peso dos ficheiros da galeria |
|---|---|---:|---:|
| Árvore Encantada | Árvores | 9 | 742 kB |
| Bolas Encantadas | Bolas | 13 | 3 050 kB |
| Patinhas Mágicas | Animais | 2 | 384 kB |
| Árvore da Família | Árvores | 3 | 529 kB |

**Base de análise:** leitura integral do HTML, CSS, JavaScript e instruções; inventário e descodificação das 27 fotografias; inspeção visual das quatro capas; verificação de caminhos, identificadores, dados do catálogo e sintaxe JavaScript. As conclusões sobre comportamento resultam da leitura do código, salvo indicação em contrário. Não houve ensaio de utilização num navegador ou telemóvel real. Os pesos são de ficheiros locais, em unidades decimais, não medições de tráfego.

## 3. Inventário dos ficheiros existentes

| Caminho | Quantidade | Tamanho | Função |
|---|---:|---:|---|
| `index.html` | 1 | 3 494 B | Página, navegação, secções e estrutura do diálogo |
| `style.css` | 1 | 8 583 B | Tipografia, composição, animações e regras responsivas |
| `app.js` | 1 | 3 974 B | Catálogo, filtros, galeria, contacto, revelação de secções e partículas |
| `products.js` | 1 | 1 741 B | Configuração do Instagram e dados dos quatro produtos |
| `LEIA-ME.txt` | 1 | 325 B | Instruções da V4 e nota sobre autorização das fotografias |
| `assets/arvore-01.webp` a `assets/arvore-09.webp` | 9 | 741 892 B | Galeria da Árvore Encantada |
| `assets/foto-01.webp` a `assets/foto-18.webp` | 18 | 3 963 666 B | Galerias dos outros três produtos |
| **Total** | **32** | **4 723 675 B** | **5 ficheiros na raiz e 27 em `assets/`** |

Todas as fotografias estão referenciadas e não há duplicados binários. A numeração de cada série é contínua. Não foram encontrados ficheiros de compilação, dependências declaradas, testes, configuração específica do Netlify ou repositório Git nesta pasta.

## 4. Arquitetura atual

- **HTML:** fornece a capa, as secções editoriais, a navegação por âncoras e um `<dialog>` nativo. A grelha `#products` começa vazia.
- **Dados:** `products.js` fornece título, categoria, texto curto, descrição, capa, lista ordenada de fotografias e cor de fundo. Cada capa corresponde à primeira fotografia da respetiva galeria.
- **JavaScript:** `app.js` lê esses dados, cria os cartões, filtra-os e preenche um diálogo reutilizado por todos os produtos. Depende de `products.js` ser carregado primeiro. A galeria tem setas, contador, miniaturas e comandos de teclado.
- **CSS:** uma folha de estilos controla toda a apresentação. A composição final resulta de sucessivas redefinições: por exemplo, a grelha passa de três para quatro colunas e a fotografia da capa passa de flutuante a estática. Em larguras até 760 px, a grelha final tem duas colunas.
- **Alojamento:** os caminhos são locais e relativos. Não há servidor aplicacional, base de dados ou compilação obrigatória. A opção de abrir `index.html` diretamente, documentada no `LEIA-ME.txt`, é uma vantagem a preservar enquanto for útil ao atelier.

**Limite de expansão:** os produtos estão separados da interface, mas as coleções ainda não. «Natal Encantado» está escrito diretamente no HTML e em `app.js`; os botões de categoria também são manuais. Acrescentar um produto de uma categoria existente é simples. Acrescentar uma segunda coleção implica editar vários locais e é fácil apresentar uma peça sob o nome errado.

## 5. Pontos fortes

- **As fotografias já transmitem a proposta da marca.** Na capa da Árvore Encantada veem-se a silhueta completa, o laço e o nome suspenso. Na capa de Bolas Encantadas vê-se imediatamente que a cor e a inscrição variam. São argumentos de personalização mais fortes do que um efeito gráfico adicional.
- **A base tem pouco peso fora das imagens.** HTML, CSS e os dois scripts somam **17 792 B** antes de compressão. Não há fontes remotas, bibliotecas de animação ou serviços externos necessários para desenhar a página.
- **Já existem boas decisões de acessibilidade:** idioma definido, um título principal, botões nativos, foco visível, botões da galeria identificados, contador com anúncio de atualização e suporte para `prefers-reduced-motion`.
- **As imagens não apresentam falhas técnicas detetadas.** As 27 foram descodificadas com sucesso; não foram encontrados caminhos locais quebrados nem identificadores HTML duplicados.
- **A base visual é coerente:** azul noturno, dourado, títulos serifados e numeração editorial. É possível evoluir esta linguagem sem comprar um tema nem substituir as fotografias.

## 6. Problemas identificados e respetiva gravidade

A gravidade considera o objetivo desta versão: descobrir uma peça, perceber a personalização e contactar a marca a partir do telemóvel.

| Gravidade | Estado | Constatação e consequência |
|---|---|---|
| **Alta** | **Verificado** | `CONFIG.instagram` está vazio em `products.js`. `app.js` esconde o botão e mostra «Ligação ao Instagram por configurar.». O principal percurso de contacto termina sem destino útil. |
| **Alta** | **Verificado** | O catálogo depende integralmente de JavaScript. Sem o script, permanecem os filtros e o título, mas não aparece qualquer cartão. Também não há endereço individual de produto para partilha. |
| **Média** | **Verificado** | As miniaturas usam os mesmos WebP que a imagem de detalhe. Na galeria Bolas Encantadas, os 13 ficheiros somam 3,05 MB. Existe carregamento diferido nas miniaturas; o total efetivamente transferido ao abrir o diálogo não foi medido. |
| **Média** | **Verificado** | O diálogo não associa o respetivo título através de `aria-labelledby` nem tem outro nome acessível explícito. Os filtros só recebem `aria-pressed` depois da primeira interação. |
| **Média** | **Verificado** | A faixa de texto desloca-se continuamente, repete a mensagem e não tem comando de pausa. O modo de movimento reduzido ajuda, mas não oferece uma escolha a quem não tenha ativado essa preferência. |
| **Média** | **Verificado** | «Conhecer a marca» leva ao contacto tanto no atelier como na ficha de produto. O rótulo não descreve bem o destino e, na ficha, não ajuda o visitante a pedir aquela peça. |
| **Média** | **Verificado** | O site tem título, mas não tem descrição de pesquisa nem metadados Open Graph. O conteúdo inicial não distingue produtos para efeitos de partilha. A pré-visualização efetivamente escolhida por cada plataforma não foi testada. |
| **Média** | **Verificado** | O nome da coleção e as categorias estão repartidos entre código e dados. O CSS concentra várias versões de algumas regras em três linhas extensas; `app.js` também está concentrado em três linhas. A manutenção é mais difícil do que o tamanho do projeto justificaria. |
| **Média** | **Risco a validar** | O cabeçalho fixo, a navegação horizontal e a mudança direta de quatro para duas colunas merecem ensaio a 320 px, em tablet e com ampliação. Não foi demonstrado transbordo ou sobreposição em dispositivo. |
| **Baixa a média** | **Risco a medir** | O canvas redesenha estrelas continuamente enquanto a animação está ativa. O número é limitado a 110 e há respeito pela preferência inicial de movimento reduzido. O impacto na bateria e na fluidez não foi medido. |

**Segurança:** na inspeção dos ficheiros, não identifiquei segredos, formulários, rastreio de terceiros ou manipulação de dados de clientes. Os textos dos produtos são inseridos com `textContent` e a ligação externa, quando configurada, usa `noopener noreferrer`. Isto mantém reduzida a superfície de exposição da V4. Os cabeçalhos HTTP, o HTTPS e as permissões da conta de alojamento não podem ser atestados a partir da pasta local.

## 7. Oportunidades de melhoria

**A maior poupança está nas galerias.** As fotografias representam **4 705 558 B**, cerca de 99,6% do projeto, mas esse total não é o custo de abrir a página. A capa, a imagem do atelier e os quatro cartões reutilizam ficheiros: em conjunto referenciam **quatro imagens distintas, num total de 688 656 B**. A capa de abertura representa apenas 65 614 B; só a fotografia de Bolas Encantadas representa 329 326 B. Faz mais sentido servir tamanhos adequados a cada uso do que voltar a comprimir todas as fotografias.

**A maior oportunidade editorial está na personalização.** Na ficha de uma árvore, o visitante deve distinguir rapidamente *o que está a ver*, *o que pode escolher* e *como pedir algo semelhante*. Ordenar a galeria por função — peça completa, detalhe da inscrição, variante, base — é mais útil do que apresentar treze exemplos sem legenda.

**A maior oportunidade de divulgação está na ligação direta.** Uma publicação sobre Patinhas Mágicas deveria poder abrir essa peça, com fotografia, descrição e contacto próprios. A biografia pode continuar a apontar para a coleção completa.

## 8. Recomendações técnicas

1. **Resolver primeiro o contacto.** Usar o URL oficial confirmado pela marca. Na ficha, preferir uma ação como «Perguntar por esta peça no Instagram». Manter visível o nome do produto para ser fácil mencioná-lo na mensagem. Não presumir que o Instagram aceita texto pré-preenchido.
2. **Entregar o catálogo essencial em HTML.** A grelha e as ligações devem existir antes da execução de JavaScript; filtros e galeria podem continuar a enriquecê-las. Evitar manter duas listas de produtos manualmente. A decisão sobre geração automática depende da frequência de atualização.
3. **Preservar `assets/` e criar derivados separados.** Gerar miniaturas e larguras adequadas aos cartões; usar `srcset` e `sizes`; declarar dimensões; manter a imagem de detalhe disponível quando solicitada. A imagem principal deve continuar a ser descoberta cedo. Reservar o carregamento diferido para imagens fora da primeira vista.
4. **Tornar o conteúdo mais robusto.** Atribuir identificador estável a produto e coleção, guardar legendas por fotografia e validar caminhos, capas, categorias e galerias não vazias antes de publicar.
5. **Melhorar o SEO e a partilha de forma proporcional.** Definir uma descrição em português de Portugal e uma imagem social autorizada. Quando houver domínio definitivo e fichas próprias, acrescentar títulos individuais, endereços canónicos e mapa do site. Não inventar preços, disponibilidade ou avaliações para preencher metadados.
6. **Preparar o alojamento sem aumentar o custo fixo.** A estrutura atual é compatível com publicação estática no Netlify, sem comando de compilação. Numa fase autorizada, verificar HTTPS, tipos de conteúdo, cache e cabeçalhos. Evitar cache longa e imutável para ficheiros cujo conteúdo muda sem mudar de nome.

## 9. Recomendações visuais e de experiência de utilização

**Direção proposta: um livro de amostras do atelier.** A numeração já presente — «01 / A coleção», «02 / O atelier» — pode passar a organizar a experiência. Cada coleção funciona como um capítulo e cada produto como uma página de amostras. Isto dá uma função à temática mágica e permite acrescentar coleções que não sejam de Natal.

| Elemento | Aplicação à Nimbus3Dprint |
|---|---|
| **Primeiro ecrã** | Manter a fotografia real em destaque e dizer explicitamente «Peças personalizadas em impressão 3D, criadas em Portugal». Conservar a frase de marca, mas garantir que quem chega pela biografia percebe logo o que pode descobrir. |
| **Cartões** | Mostrar o nome e uma diferença concreta: «Nome e mensagem na base», «Escolha de cor e nome». Verificar o recorte de cada capa: o `object-fit: cover` pode cortar precisamente a inscrição que vende a ideia. |
| **Galeria** | Dar prioridade à fotografia, manter setas e contador, acrescentar legendas curtas. Avaliar o gesto de deslizar como complemento aos botões; garantir que não impede a deslocação vertical. |
| **Atelier** | A secção atual reutiliza a capa de Bolas Encantadas. Uma fotografia futura do processo — impressão da inscrição, montagem ou acabamento — explicaria o trabalho da marca melhor do que repetir o produto final. |
| **Luz e movimento** | Aproveitar a luz quente que já existe nas fotografias. Uma revelação curta da moldura ou um brilho discreto na abertura da coleção é suficiente. Reduzir movimentos simultâneos junto de nomes que o visitante precisa de ler. |
| **Cursor e profundidade** | Se forem experimentados, limitar o efeito a dispositivos com ponteiro preciso. O telemóvel deve receber a composição completa sem depender de cursor, inclinação ou parallax. |
| **Identidade própria** | Desenvolver um motivo gráfico derivado das camadas de impressão ou do traçado de um filamento. Pode servir de separador de capítulos e assinatura da marca sem recorrer a brasões, tipos de letra ou símbolos reconhecíveis de Harry Potter. |

## 10. Tecnologias recomendadas e respetiva justificação

| Tecnologia | Decisão | Justificação específica |
|---|---|---|
| **HTML, CSS e JavaScript nativos** | **Manter agora** | Resolvem navegação, filtros, diálogo, transições e partículas. Preservam o baixo peso e o fluxo simples de alojamento. |
| **Astro com geração estática** | **Preferência se o catálogo crescer** | Resolve uma necessidade concreta: gerar catálogo, páginas de coleção e fichas individuais a partir de uma fonte de dados, enviando pouco JavaScript ao visitante. O custo é introduzir Node, dependências e compilação. |
| **Vite isolado** | Adiar | Melhora a experiência de desenvolvimento e o empacotamento, mas não resolve por si só a organização editorial nem a geração de fichas. Não é necessário para corrigir a V4. |
| **React** | Não adotar como base nesta fase | Quatro produtos, filtros e um diálogo não justificam uma aplicação completa no navegador. Poderá fazer sentido num configurador complexo, como componente isolado. |
| **Tailwind CSS** | Manter CSS convencional | O problema atual é a sobreposição de regras, não a falta de utilitários. Organizar o CSS e centralizar cores, espaçamentos e tipografia tem menor custo de migração. |
| **GSAP ou Motion** | Avaliar apenas num protótipo delimitado | Considerar uma destas bibliotecas se uma sequência aprovada exigir coordenação que o CSS não faça bem. Medir a diferença visual e o custo em telemóvel antes de a integrar. |
| **Three.js** | Reservar para uma funcionalidade 3D real | Justificável se o visitante puder rodar ou personalizar um modelo e isso melhorar a escolha. Para estrelas, iluminação ornamental ou profundidade ligeira, o custo gráfico e de produção de modelos não se justifica. |

## 11. Referências visuais e inspirações

Foram consultadas as páginas públicas seguintes. A análise incide na apresentação documentada e na organização do conteúdo; não foram feitos testes de velocidade ou interação nestes sites.

- **[Prestige — Maestrooo / Shopify Theme Store](https://themes.shopify.com/themes/prestige/presets/prestige).** A referência útil é a combinação de galeria, detalhe de alta resolução e apresentação editorial da coleção. Para a Nimbus, isso traduz-se numa capa forte, detalhe legível e passagem clara entre peça e coleção. Não é necessário comprar o tema nem adotar Shopify.
- **[House of MinaLima](https://www.minalima.com/).** A organização por temas, os capítulos sazonais e o uso de composições de capa distintas para computador e telemóvel são referências pertinentes. A aplicação à Nimbus seria escolher o enquadramento de cada fotografia e a sequência de cada coleção. A iconografia, as ilustrações e os elementos licenciados pertencem ao universo daquela marca.

## 12. Proposta de arquitetura futura

**Curto prazo:** conservar a V4 estática. Separar configuração da marca, dados de coleção e dados de produto; organizar o CSS por componentes; manter a galeria e os filtros em JavaScript pequeno. O primeiro objetivo é que uma alteração editorial não obrigue a procurar o mesmo texto em vários ficheiros.

**Quando existirem várias coleções ou uma necessidade regular de fichas partilháveis:** gerar o site estaticamente a partir de um catálogo validado. Nesse cenário, recomendo Astro com esta organização lógica:

| Conteúdo | Responsabilidade |
|---|---|
| Configuração da marca | Nome, perfil oficial, domínio e valores comuns |
| Coleção | Identificador, título, introdução, capa e ordem de apresentação |
| Produto | Identificador e endereço estáveis, coleção, categoria, personalizações, descrição e galeria ordenada |
| Fotografia | Caminho para o original preservado, derivados, dimensões, descrição e legenda pública |
| Páginas | Entrada, `/colecoes/<colecao>/` e `/produtos/<produto>/`, reutilizando os mesmos dados |
| Interatividade | Filtros e ampliação de fotografias como complementos ao HTML gerado |

**Gestão simples de produtos:** para uma pessoa que aceite editar ficheiros, um registo por produto, um exemplo preenchido e validação automática são suficientes. Se a atualização passar a ser frequente ou feita por alguém não técnico, avaliar um editor de conteúdos ligado ao repositório, com pré-visualização e histórico. A autenticação, as permissões e o tratamento de fotografias devem ser avaliados antes de escolher um CMS. Não se justifica começar por desenvolver um painel próprio.

Os identificadores estáveis também permitem associar futuramente variantes, stock ou um serviço de comércio sem mudar os endereços que já circulam no Instagram.

## 13. Plano de implementação por etapas e prioridades

As etapas são propostas independentes, **cada uma sujeita a aprovação prévia**. Antes de começar a etapa escolhida, deverá ser apresentada a lista definitiva de ficheiros e alterações. No fim, o relatório de implementação deverá identificar o que mudou, os testes executados, os resultados e as limitações.

| Etapa | Objetivo e alterações propostas | Ficheiros e tecnologias previstos | Dependências e riscos | Critério de aceitação |
|---|---|---|---|---|
| **1 · Prioridade alta** | Completar o percurso Instagram → coleção → peça → contacto; esclarecer botões, corrigir nome do diálogo e estado inicial dos filtros. | `products.js`, `index.html`, `app.js`; CSS apenas se necessário. Tecnologias nativas. | URL oficial confirmado; testar a abertura no navegador interno do Instagram. | As quatro peças conduzem ao perfil correto; filtros e galeria continuam operacionais; diálogo e estado selecionado são identificáveis por tecnologia de apoio. |
| **2 · Prioridade alta** | Reduzir transferências evitáveis e melhorar a leitura das fotografias em telemóvel. | Novos derivados de imagem; `products.js`, `index.html`, `app.js`, `style.css`; WebP e imagens responsivas. | Aprovação dos recortes; evitar degradar inscrições e acabamentos. | Originais intactos; miniaturas deixam de pedir ficheiros de detalhe; redução medida face à V4 no mesmo dispositivo e condição de rede. |
| **3 · Prioridade média** | Definir a linguagem de livro de amostras, simplificar o movimento e melhorar a narrativa do atelier. | `style.css`, `index.html`, eventualmente `app.js` e novos elementos gráficos originais. | Aprovação visual; eventual necessidade de fotografia do processo. | Capa e cartões legíveis em telemóvel; peça reconhecível sem animação; sem regressão medida de navegação ou desempenho. |
| **4 · Prioridade condicionada ao crescimento** | Centralizar o catálogo e produzir fichas partilháveis, com metadados e pré-visualização social. | Dados, modelos de página, eventual projeto Astro e configuração de compilação Netlify. | Acordar endereços, domínio e fluxo editorial; manter referências existentes. | Acrescentar um produto sem editar a interface; abrir diretamente a ficha com JavaScript desligado; partilha com título e fotografia corretos. |
| **5 · Opcional** | Introduzir gestão visual ou uma funcionalidade avançada quando houver necessidade demonstrada. | Integração CMS ou componente isolado, a definir em proposta própria. | Custos, permissões, manutenção e, para 3D, disponibilidade de modelos adequados. | A pessoa responsável consegue concluir o fluxo acordado; o visitante não suporta o custo da funcionalidade quando não a usa. |

## 14. Riscos e possíveis custos futuros

- **Alojamento:** a [tabela de preços do Netlify](https://www.netlify.com/pricing/) consultada apresenta um plano gratuito de **300 créditos**. Transferências, pedidos e publicações de produção contam para o consumo. Uma montra estática é compatível com a intenção de começar a custo zero; a gratuitidade efetiva depende do plano da conta, da frequência de publicação e do tráfego, sobretudo após divulgação no Instagram.
- **Domínio próprio:** é opcional para a análise e normalmente implica renovação paga. A decisão sobre o domínio deve preceder a divulgação em grande escala de endereços definitivos.
- **Fotografias e privacidade:** há nomes legíveis nas próprias peças. Não foram encontrados blocos EXIF ou XMP nos 27 WebP, mas isso não elimina o conteúdo visível. O `LEIA-ME.txt` já assinala a necessidade de confirmar autorizações; a auditoria não verificou essas autorizações.
- **Identidade visual:** ornamentos originais, fotografia própria e uma linguagem ligada ao fabrico reduzem a dependência de referências de terceiros. Ilustração encomendada, fontes comerciais e novas sessões fotográficas teriam custos próprios.
- **Manutenção e expansão:** uma migração traz tempo de configuração e atualização de dependências. Um CMS acrescenta gestão de acessos. Uma futura loja acrescenta encomendas, pagamentos, expedição e tratamento de dados; é uma decisão operacional distinta da melhoria visual da montra.

## 15. Estratégia de testes e validação

### Testes realizados nesta auditoria

| Verificação | Resultado |
|---|---|
| Sintaxe de `app.js` e `products.js` | Ambos passaram em `node --check`. Este teste não executa a interface. |
| Caminhos locais, âncoras e identificadores | Nenhum destino local em falta nas referências verificadas; nenhum `id` duplicado; todos os alvos diretos por identificador consultados pelo JavaScript existem no HTML. |
| Coerência do catálogo | 4 produtos; contagem esperada dos filtros: Todos 4, Árvores 2, Bolas 1, Animais 1. As quatro capas são a primeira fotografia da respetiva galeria. |
| Integridade das imagens | 27 WebP distintos, 27 descodificações sem erro, nenhuma fotografia sem referência. |
| Dimensões | 15 imagens de 1114 × 1500; 6 de 1080 × 1350; 3 de 1000 × 1500; 2 de 1440 × 1440; 1 de 1500 × 1000. A diversidade de proporções justifica verificar recortes individualmente. |
| Contraste calculado de pares de cores | Texto de parágrafo `#b9bdb3` sobre `#151c31`: **8,85:1**. Texto auxiliar `#b9ac91` sobre `#090d1c`: **8,63:1**. Texto do botão `#17111a` sobre a tonalidade `#b98c43`: **6,09:1**. São amostras da paleta, não uma certificação de acessibilidade. |

### Validação a realizar antes de aprovar uma versão para publicação

1. **Percurso real no Instagram:** testar em iPhone e Android a abertura pela biografia, seleção de um produto, consulta de várias fotos e contacto. Repetir em Safari e Chrome fora da aplicação.
2. **Responsividade e toque:** verificar 320, 360, 390, 760, 768 e 1024 px, orientação horizontal e ampliação a 200%. Confirmar que o cabeçalho não tapa os destinos das âncoras e que é possível alcançar a última miniatura.
3. **Acessibilidade:** percorrer por teclado; abrir, navegar e fechar o diálogo; verificar retorno do foco ao cartão, anúncio do título e contador, indicação do filtro e movimento reduzido. Complementar com VoiceOver ou TalkBack.
4. **Desempenho:** medir primeiro a V4 para obter uma referência; depois repetir com cache vazia e rede móvel simulada. Medir separadamente **entrada na página** e **abertura da galeria de 13 fotos**. Registar pedidos, bytes, imagem principal e fluidez. Como metas futuras de experiência real, usar LCP ≤ 2,5 s, INP ≤ 200 ms e CLS ≤ 0,1 no percentil 75, quando houver tráfego suficiente.
5. **Fotografia e regressão:** comparar lado a lado capas, miniaturas e detalhe; confirmar que a inscrição permanece legível e que os 27 originais mantêm a mesma assinatura digital.
6. **Alojamento e partilha:** apenas após autorização de publicação, testar HTTPS, cache, página inexistente, acesso direto às fichas e pré-visualizações sociais com o domínio definitivo.

**Limitações:** não foram medidos tempos de carregamento, Core Web Vitals, bateria, tráfego real, comportamento de leitores de ecrã nem apresentação no navegador interno do Instagram. Não houve publicação de teste no Netlify. A integridade e os metadados foram verificados nas 27 imagens; a inspeção visual incidiu nas quatro capas. Não há, por isso, fundamento para atribuir uma pontuação Lighthouse, garantir conformidade WCAG ou afirmar que existe uma falha visual num modelo específico de telemóvel.

## 16. Conclusão

A V4 tem uma base adequada para a Nimbus3Dprint. **A primeira melhoria que um visitante vai sentir é poder olhar para uma peça, perceber o que pode personalizar e chegar ao atelier sem perder o contexto.** A segunda é conseguir comparar fotografias com rapidez e ler os detalhes que tornam cada peça única.

A decisão recomendada é **manter a arquitetura atual para as primeiras melhorias** e reservar Astro para o momento em que fichas individuais e várias coleções tornem a geração estática vantajosa. A identidade premium pode começar já na seleção das imagens, na sequência da galeria e na clareza da tipografia. Nenhuma etapa de implementação foi iniciada.