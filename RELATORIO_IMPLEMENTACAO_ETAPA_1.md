# Nimbus3Dprint — Relatório de implementação da Etapa 1

**Proteção e preparação do projeto · V4 · 8 de dezembro de 2026**

## 1. Resultado

A V4 foi copiada para fora da pasta do site, recuperada para uma segunda pasta vazia e aberta no Chrome a partir dessa recuperação. O inventário, a cópia e o ensaio correspondem aos mesmos **32 ficheiros e 4 723 675 bytes**, sem diferenças de caminho, tamanho ou SHA-256. O commit local de referência também reproduz os bytes dos 32 originais. Não foi necessário instalar dependências.

Não houve alterações ao HTML, CSS, JavaScript, instruções originais nem fotografias. Não houve publicação, configuração de remoto ou início do redesign. Os problemas encontrados nos testes ficaram registados, sem correção nesta etapa.

## 2. Entregáveis e localização

Os caminhos seguintes são relativos a `C:\Users\João\Desktop\3D\site`.

| Caminho | Conteúdo e finalidade |
|---|---|
| `../Nimbus3Dprint-backups/V4-2026-12-08/originais/` | Cópia integral da pasta V4 antes da criação de `.git` ou dos relatórios. |
| `../Nimbus3Dprint-backups/V4-2026-12-08/INVENTARIO_V4_SHA256.csv` | 32 registos, com `Caminho` relativo, `Bytes` e `SHA256`. CSV em UTF-8. |
| `../Nimbus3Dprint-backups/V4-2026-12-08/ensaio-recuperacao/` | Restauro efetuado exclusivamente a partir de `originais/`. Conservado para inspeção. |
| `.git/` | Repositório local, ramo `main`, commit inicial `a7e330780d8d876bb66298ae0e75119558b461e0`. |
| `RELATORIO_ANALISE_TECNICA_NIMBUS.md` | Texto integral da auditoria aprovada, exportado da conversa sem revisão retroativa. A nota sobre o modo de planeamento descreve o estado à data da auditoria. |
| `RELATORIO_IMPLEMENTACAO_ETAPA_1.md` | Presente relatório: proteção, restauro, resultados de navegador, limitações e decisões de âmbito. |

O diretório de cópias é irmão de `site/`. Os dois relatórios estão na raiz por pedido expresso e não fazem parte do commit original. Numa futura publicação, preparar o conjunto de ficheiros públicos sem os relatórios internos, o repositório, o inventário ou as cópias.

## 3. Verificações de integridade e Git

1. Antes da cópia, foram enumerados os ficheiros da origem, incluindo os ocultos, e calculado o SHA-256 individual. A origem continha os cinco ficheiros da raiz e os 27 WebP, sem `.git`.
2. Os originais foram copiados para um diretório novo. O destino foi novamente enumerado e lido, sem reutilizar as assinaturas calculadas na origem. A comparação incluiu diferenças nos dois sentidos para detetar caminhos em falta e adicionais.
3. Criou-se outra pasta vazia, copiou-se o conteúdo **da cópia** e repetiu-se a verificação contra o CSV guardado.
4. Só depois de ambas as comparações passarem foi inicializado o Git. A conversão automática de fins de linha foi desativada neste repositório. Foram incluídos exclusivamente os 32 caminhos originais. Foi usada uma identidade técnica apenas para este commit, sem alterar a configuração global do utilizador. `git remote -v` não devolveu entradas.
5. Os 32 objetos de ficheiro do commit foram extraídos em memória e comparados individualmente com o inventário e com os ficheiros de trabalho. Esta verificação confirma também que não houve conversão dos bytes dos ficheiros de texto.

| Conjunto examinado | Ficheiros | Bytes | Resultado |
|---|---:|---:|---|
| Origem antes de Git e dos relatórios | 32 | 4 723 675 | Referência |
| `originais/` | 32 | 4 723 675 | 0 diferenças |
| `ensaio-recuperacao/` | 32 | 4 723 675 | 0 diferenças |
| Conteúdo do commit V4 | 32 | 4 723 675 | 0 diferenças |

**SHA-256 do próprio CSV:** `F5BE94D636B3F6DECDE9B20449590EA7B9ACA24519A2535E3691F7889D261758`.

**SHA-256 da auditoria exportada:** `67AE664FAE76C33B8F76B1252B374894C9C7D9827AE45DBE141909B52510156F` (28 147 bytes UTF-8; 16 secções).

## 4. Procedimento de recuperação

O objetivo é reconstruir uma V4 utilizável **sem sobrescrever a pasta de trabalho**. Os comandos abaixo são para PowerShell, partindo da pasta principal `site`. Usam um novo destino fora de `site` e recusam reutilizar um diretório existente.

```powershell
$ErrorActionPreference = 'Stop'
$base = (Resolve-Path '..\Nimbus3Dprint-backups\V4-2026-12-08').Path
$csv = Join-Path $base 'INVENTARIO_V4_SHA256.csv'
$originais = Join-Path $base 'originais'
$destino = Join-Path $base ('recuperacao-' + (Get-Date -Format 'yyyyMMdd-HHmmss'))
$assinaturaCSV = 'F5BE94D636B3F6DECDE9B20449590EA7B9ACA24519A2535E3691F7889D261758'

if ((Get-FileHash -LiteralPath $csv -Algorithm SHA256).Hash -ne $assinaturaCSV) {
    throw 'O inventário não corresponde à referência da Etapa 1.'
}
if (Test-Path -LiteralPath $destino) { throw 'O destino já existe.' }
New-Item -ItemType Directory -Path $destino | Out-Null
Get-ChildItem -LiteralPath $originais -Force | ForEach-Object {
    Copy-Item -LiteralPath $_.FullName -Destination $destino -Recurse -Force
}

$esperado = @(Import-Csv -LiteralPath $csv)
$obtido = @(Get-ChildItem -LiteralPath $destino -Recurse -File -Force | ForEach-Object {
    [pscustomobject]@{
        Caminho = $_.FullName.Substring($destino.Length + 1).Replace('\', '/')
        Bytes   = [long]$_.Length
        SHA256  = (Get-FileHash -LiteralPath $_.FullName -Algorithm SHA256).Hash
    }
})
$diferencas = Compare-Object $esperado $obtido -Property Caminho,Bytes,SHA256 -CaseSensitive
if ($obtido.Count -ne 32 -or ($obtido | Measure-Object Bytes -Sum).Sum -ne 4723675 -or $diferencas) {
    $diferencas | Format-Table
    throw 'Recuperação não validada. Manter a pasta de trabalho intacta.'
}
"V4 recuperada e validada: $destino"
```

Após a verificação, abrir o `index.html` do **novo destino**, confirmar os quatro cartões e abrir uma galeria. A pasta validada é uma V4 autónoma, sem necessidade de `.git`, Node ou servidor para esse uso. A substituição de qualquer versão de trabalho é uma decisão posterior. A cópia está fora da pasta de publicação, mas na mesma unidade: protege contra alterações no projeto, não contra perda física desse disco.

## 5. Método dos testes de referência

- **Ambiente:** Windows, Google Chrome `159.0.8154.58` em modo sem interface gráfica, perfil temporário isolado, automatizado pelo protocolo DevTools com Node.js `26.14.0` e APIs nativas. Sem instalação de pacotes, extensões ou serviços externos.
- **Origem dos dados:** primeiro abriu-se diretamente o `index.html` recuperado através de `file://`. Para os ensaios HTTP, um servidor temporário, acessível apenas por `127.0.0.1`, serviu os ficheiros dessa mesma recuperação. Não houve publicação. O servidor foi encerrado no fim.
- **Carregamento medido:** 390 × 844 píxeis CSS, escala 1, cache HTTP limpa antes da navegação, latência configurada de 80 ms, 1,2 Mbit/s de descarga e 0,75 Mbit/s de envio, sem limitação artificial de CPU. Respostas sem compressão HTTP, com cache de 600 s. Uma execução de referência.
- **Galeria medida:** abertura imediatamente após a entrada, com a fotografia de capa já em cache. Contabilizaram-se os pedidos adicionais no servidor durante 22 s, sem percorrer manualmente a faixa de miniaturas. Retirou-se depois o limite de rede para os testes funcionais.
- **Interação:** testes de geometria no motor de apresentação do navegador; ativação de controlos através do DOM; teclas de setas e Escape enviadas pelo protocolo de entrada do Chrome. Registo de mensagens de consola, exceções de execução, falhas de transporte e respostas HTTP.

## 6. Resultados no navegador

### Carregamento e desempenho

| Medida observada | Resultado |
|---|---:|
| Cartões ao abrir o `index.html` recuperado diretamente | 4 |
| `DOMContentLoaded` concluído | 459,5 ms |
| LCP observado antes da primeira interação | 1 816 ms |
| Evento `load` concluído | 4 934,1 ms |
| Respostas iniciais bem-sucedidas | 8: HTML, CSS, 2 scripts e 4 WebP distintos |
| Conteúdo inicial servido, sem cabeçalhos | 706 448 B, dos quais 688 656 B de fotografias |
| Pedido inicial adicional | `favicon.ico`, HTTP 404, sem corpo |
| Abertura de «Bolas Encantadas» até descodificar a primeira fotografia já em cache | 38,3 ms |
| Pedidos de imagens adicionais após abrir essa galeria | 12 WebP, 2 720 998 B de conteúdo servido |

As imagens com origem definida na vista inicial estavam carregadas e tinham largura natural positiva. A primeira fotografia da galeria pôde aparecer rapidamente, mas houve pedidos dos **12 restantes ficheiros integrais** para uma galeria de 13 miniaturas. Os 38,3 ms não representam o tempo de transferência da galeria inteira. Os pesos são dos corpos servidos, não incluem cabeçalhos e não representam tráfego real no Netlify.

### Filtros, galerias e navegação

| Teste | Resultado efetivamente observado |
|---|---|
| Filtros Todos / Árvores / Bolas / Animais | **4 / 2 / 1 / 1** cartões, respetivamente. Reposição de Todos antes de testar as galerias. |
| Galerias | **9 / 13 / 2 / 3** fotografias nos quatro produtos. As 27 miniaturas abriram uma imagem descodificável com a origem esperada, contador correto e indicação da miniatura selecionada. |
| Mudança de fotografia | Avançar na última voltou à primeira; depois de recuar, as teclas direita e esquerda fizeram a passagem entre extremos nos quatro produtos. |
| Fecho e foco | Botão de fecho na primeira galeria e Escape nas restantes. Nas quatro, o diálogo fechou e o foco regressou ao cartão de origem que tinha o foco antes da abertura. |
| Navegação | Coleção, Atelier e Contacto atualizaram o fragmento do endereço. «Voltar ao topo» terminou com deslocação vertical de 0 px. |
| Cabeçalho fixo | A 390 px de largura, o início das secções Coleção e Atelier ficou aproximadamente a 0 px do topo, por trás dos 58 px do cabeçalho. Isto mede a posição da secção, não demonstra por si só que o respetivo título ficou ilegível. |
| Contacto | Botão Instagram oculto, confirmando em execução o comportamento identificado na auditoria. Não existe destino de contacto configurado a testar. |

### Responsividade e movimento

| Janela em píxeis CSS | Colunas de produto | Geometria observada |
|---|---:|---|
| 320 × 568, 360 × 800, 390 × 844, 760 × 900 | 2 | Sem transbordo horizontal da página ou do diálogo; sem interseção horizontal entre logótipo e navegação. |
| 768 × 1024, 844 × 390, 1024 × 768 | 4 | Mesmas verificações de geometria aprovadas, incluindo a orientação horizontal baixa. |

O teste do diálogo nesta matriz usou o primeiro produto; a faixa de miniaturas tem deslocação própria. As medições de caixas não avaliam a qualidade estética de cada recorte nem o conforto de toque.

No modo de movimento normal, os píxeis do canvas mudaram entre amostras e o navegador enumerou animações CSS de entrada, pulsação, rotação, brilho e faixa deslizante. Com `prefers-reduced-motion: reduce` aplicado **antes de recarregar**, o canvas ficou oculto e o navegador devolveu **zero animações ativas**. Não foram medidos FPS nem consumo de energia.

### Consola e rede

**Zero exceções JavaScript e zero falhas de transporte observadas.** A consola registou **um erro de recurso**: `favicon.ico` devolveu HTTP 404 no servidor de ensaio. Uma resposta HTTP 404 é distinta de uma falha de transporte. Não houve erro de carregamento de HTML, CSS, scripts ou fotografias do catálogo.

## 7. Limitações e decisão de continuidade

As medições provêm de uma execução de laboratório num único motor. Não são uma pontuação Lighthouse, uma distribuição de Core Web Vitals nem uma garantia de velocidade em produção. Não foram testados iPhone ou Android físicos, Safari, navegador interno do Instagram, leitor de ecrã, ampliação a 200%, gestos táteis reais ou políticas de cache e compressão do Netlify. Não foi necessário pedir autorização para instalar ferramentas.

**Etapa 1 concluída.** A direção aprovada para futura proposta visual combina **O Livro do Atelier** para a identidade com **Gabinete de Curiosidades** para as fichas de produto. As animações cinematográficas mais avançadas, os efeitos mágicos e as interações diferenciadoras ficam reservados para a Etapa 3. Não há autorização de implementação da Etapa 2.
