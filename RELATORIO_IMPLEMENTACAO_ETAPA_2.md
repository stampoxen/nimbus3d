# Nimbus3Dprint — Etapa 2: O Livro do Atelier

**Branch de implementação:** `development` · **Referência anterior:** `5af7b04118c0900e7a1898ad58874eabc7a4c085` · **Destino:** [website de desenvolvimento](https://development--dancing-sprite-35ab63.netlify.app/).

## 1. Resumo das alterações

A montra abre com uma capa azul noturno, uma fotografia real da Árvore Encantada e uma ação direta para a coleção. O **Capítulo I — Natal Encantado** abre sobre fundo marfim: cada peça tem número de figura, categoria, nome e indicação de personalização. A ficha apresenta a fotografia e a descrição como duas páginas de um catálogo. Em telemóvel, as páginas passam a uma coluna e o comando de fecho permanece acessível no topo da ficha.

## 2. Decisões visuais

- **Capa e identidade.** O sinete original junta um ponto de luz a três linhas sobrepostas que evocam camadas de impressão. É usado na assinatura e como ícone do site. A fotografia está enquadrada por um arco e linhas finas de construção; o nome suspenso na árvore mantém-se visível.
- **Do livro ao gabinete.** A passagem do azul para o marfim distingue o ambiente da marca da superfície de leitura do catálogo. Molduras de gravura e legendas numeradas substituem os cartões arredondados da V4. As figuras conservam o seu número quando a coleção é filtrada.
- **Tipografia.** Os títulos usam serifas de sistema, com itálico para dar ênfase; as descrições usam uma família sem serifas e as cotas usam monoespaçada. Não há pedidos a fornecedores de fontes. A paleta, as famílias, as margens e os espaçamentos principais estão definidos no início de `style.css`.
- **Atelier e colofão.** A secção editorial mostra a letra como parte do desenho da peça, recorrendo a um pormenor de uma fotografia real. O rodapé identifica a marca, reúne o índice e reserva o contacto. Não foram acrescentadas coleções fictícias, avaliações, preços ou contactos.
- **Movimento.** Entrada curta do texto, revelação pontual durante a deslocação e realce discreto das molduras em dispositivos com ponteiro. A iluminação é feita com CSS; a gravura da capa é estática. Não se manteve o ciclo contínuo de partículas nem a faixa de texto em movimento da V4. A leitura não depende de animação.

## 3. Ficheiros modificados e criados

| Caminho | Alteração |
|---|---|
| `index.html` | Capa, navegação, capítulo, cartões por modelo nativo, atelier, colofão e estrutura acessível da ficha. |
| `style.css` | Composição editorial, cores e escalas partilhadas, grelhas responsivas, foco, movimento reduzido e apresentação do diálogo. |
| `products.js` | Dados legíveis, rótulos de personalização e referências às capas leves; mantiveram-se os quatro produtos e a sequência das fotografias. |
| `app.js` | Filtros com estado inicial anunciado, cartões, galeria, seleção de miniaturas, abertura do original, animação de entrada nas secções e ativação condicional do Instagram. |
| `assets/sinete.svg` | Desenho vetorial original do atelier. A gravura geométrica da capa está no próprio HTML. |
| `assets/mini-*.webp` | 27 miniaturas, derivadas de todas as fotografias e limitadas a 112 × 144 px, mantendo a proporção. Total: 99 848 bytes. |
| `assets/capa-foto-{03,08,11}.webp` | Três derivados com 600 px de largura para cartões, estudo e consulta da capa em ecrãs menores. A fotografia de abertura `arvore-05.webp` já era leve e é reutilizada. |
| `scripts/build.py` | Lista pública explícita alargada ao sinete e aos derivados. O `netlify.toml`, o comando de compilação e a pasta de publicação mantêm-se. |
| `documentacao/etapa-2/*.jpg` e este relatório | Seis capturas para revisão visual e documentação da etapa. Não integram a compilação. |

Os derivados foram produzidos com o FFmpeg já instalado, sem editar os originais. Estão versionados: a compilação do Netlify continua a precisar apenas da biblioteca padrão de Python.

## 4. Funcionalidades preservadas

Filtros Todos, Árvores, Bolas e Animais; quatro fichas; miniaturas selecionáveis; setas e passagem circular entre fotografias; comandos de teclado; contador; fecho por botão, Escape ou fundo; regresso ao cartão que abriu a ficha. A ação «Abrir fotografia original» permite consultar o ficheiro integral, independentemente da resolução escolhida pelo navegador para a página. O contacto continua a ser ativado através de `CONFIG.instagram`.

## 5. Validação e capturas

Testes executados sobre o conteúdo de `dist/` em Chrome 159 para Windows, sem instalação de pacotes. Para os ensaios HTTP, o servidor esteve limitado ao endereço local.

| Teste | Resultado |
|---|---|
| Compilação e integridade | Compilação limpa/repetida: **62 ficheiros públicos** (4 ficheiros de página/código, 27 originais, 27 miniaturas, 3 capas, 1 sinete). Os 27 SHA-256 na origem e na saída coincidem com o inventário V4. Sem relatórios, capturas, documentação ou ferramentas na saída. |
| Sintaxe e execução | `node --check` passou nos dois scripts; o `index.html` compilado também apresentou os quatro cartões quando aberto diretamente. Nos percursos HTTP finais: **zero erros ou avisos de consola, exceções JavaScript ou falhas de transporte**. |
| Geometria | 320 × 568, 360 × 800, 390 × 844, 768 × 1024, 844 × 390, 1024 × 768 e 1440 × 900. Sem transbordo horizontal da página ou do diálogo nem interseção do logótipo com a navegação. Duas colunas de cartões até à dimensão de tablet ensaiada; quatro a 1024 e 1440 px. |
| Catálogo | Contagens dos filtros: **4 / 2 / 1 / 1**. Testadas as quatro fichas e as **9 / 13 / 2 / 3** posições das galerias. Conferidos caminho, descodificação da imagem, miniatura ativa, contador e passagem entre extremos. |
| Teclado e âncoras | Tab até ao atalho inicial, Enter para saltar à coleção, Espaço para aplicar filtro, Tab até ao cartão, Enter para abrir, foco inicial no fecho, setas para navegar e Escape para regressar ao cartão. Coleção, atelier, contacto e regresso à capa funcionais. A 390 px, o início da coleção ficou abaixo do cabeçalho fixo. |
| Movimento reduzido | Com `prefers-reduced-motion: reduce`, zero animações ativas e deslocação automática sem suavização. |

| Vista | Capa | Capítulo | Galeria |
|---|---|---|---|
| Computador · 1440 × 900 | [Capa](documentacao/etapa-2/computador-capa.jpg) | [Capítulo](documentacao/etapa-2/computador-capitulo.jpg) | [Galeria](documentacao/etapa-2/computador-galeria.jpg) |
| Telemóvel · 390 × 844 | [Capa](documentacao/etapa-2/telemovel-capa.jpg) | [Capítulo](documentacao/etapa-2/telemovel-capitulo.jpg) | [Galeria](documentacao/etapa-2/telemovel-galeria.jpg) |

## 6. Comparação com a V4

A V4 foi novamente executada a partir da cópia recuperada. Para as duas versões: mesmo Chrome e máquina, 390 × 844, escala 1, cache HTTP inicial vazia, 80 ms de latência configurada, descarga de 1,2 Mbit/s e envio de 0,75 Mbit/s, sem limitação artificial de CPU. A seguir à entrada abriu-se «Bolas Encantadas», com observação adicional dos pedidos durante 22 s. Os bytes são de conteúdo local servido, excluindo cabeçalhos. Uma observação por versão na comparação final; não representam percentis de utilização real.

| Medida | V4 | Etapa 2 |
|---|---:|---:|
| Conteúdo servido na entrada | 706 448 B | 311 405 B |
| LCP observado | 1,984 s | 1,652 s |
| Evento `load` concluído | 5,069 s | 2,411 s |
| Conteúdo adicional ao abrir «Bolas Encantadas» | 2 720 998 B | 54 962 B |
| Descodificação da primeira fotografia ao abrir a ficha | 32,6 ms | 27,1 ms |

A maior diferença foi nas galerias: na V4, só as miniaturas pediam fotografias integrais. No novo ensaio, a primeira vista reutilizou a capa já em cache e os pedidos adicionais corresponderam às 13 miniaturas. Noutro tamanho de janela ou densidade de ecrã o navegador pode selecionar a versão de maior resolução.

## 7. Limitações

Não houve ensaio em dispositivos físicos, Safari, navegador interno do Instagram ou leitor de ecrã. Não é uma certificação de acessibilidade nem uma medição de produção. Continua a não existir um perfil Instagram confirmado na configuração; o rodapé indica essa indisponibilidade sem criar uma ligação fictícia. O catálogo interativo continua a precisar de JavaScript, com indicação para quem o tenha desativado.

## 8. Proposta para a Etapa 3 — não implementada

Depois da avaliação visual, experimentar um único momento cinematográfico: o traçado do sinete, como um filamento que desenha as três camadas, na abertura do capítulo. Comparar um protótipo com a composição estática no navegador do Instagram e num telemóvel de gama média. Só avançar se a ação principal e a fotografia continuarem imediatamente disponíveis e a versão com movimento reduzido conservar a mesma informação. Não é necessário decidir já sobre uma biblioteca.

## 9. Reversão

O limite anterior a esta etapa é `5af7b04118c0900e7a1898ad58874eabc7a4c085` em `development`. Para retirar apenas o redesign, identificar o commit desta etapa com `git log --oneline development`, criar um **novo commit de reversão** com `git revert <commit-da-etapa-2>` em `development` e rever o resultado. Se existir uma `dist/` local da Etapa 2, movê-la para fora do projeto antes de voltar a compilar: a lista da versão anterior rejeita os derivados que não reconhece. Validar a compilação de 31 ficheiros e, mediante autorização, enviar a reversão exclusivamente para `origin/development`. Não é necessário reescrever histórico, modificar `main` ou repor fotografias a partir da cópia.
