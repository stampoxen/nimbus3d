# Nimbus3Dprint — Etapa 1.1: integração GitHub e preparação do Netlify

**Resultado:** a sincronização foi concluída na pasta de trabalho existente, `C:\Users\João\Desktop\3D\site`. A `main` local acompanha `origin/main`, a branch ativa é `development` e o histórico independente da V4 continua acessível em `arquivo/v4-original`. As secções 1–6 documentam a sincronização inicial, sem envio. A secção 7 documenta a preparação posterior da publicação de desenvolvimento.

## 1. Estado Git verificado

Remoto: `origin` → `https://github.com/stampoxen/nimbus3d.git`. O `fetch` foi repetido antes da sincronização. O GitHub anunciou apenas `refs/heads/main`.

| Referência | Commit | Finalidade |
|---|---|---|
| `arquivo/v4-original` | `a7e330780d8d876bb66298ae0e75119558b461e0` | Conserva o commit de raiz local, anterior aos relatórios. Branch exclusivamente local. |
| `origin/main` | `0b8835c6713866cf5e1162e8b6284c4913eab97d` | Último estado oficial obtido do GitHub. |
| `main` | `0b8835c6713866cf5e1162e8b6284c4913eab97d` | Acompanha `origin/main`; zero commits de diferença. |
| `development` | `0b8835c6713866cf5e1162e8b6284c4913eab97d` | Criada a partir da `main` sincronizada; ativa, local e sem upstream. |

Os dois commits de raiz eram independentes. Não foi necessário inventar uma relação entre eles através de um merge: o histórico local ficou preservado na branch de arquivo e a linha oficial é a já utilizada pelo GitHub.

## 2. Como se preservou a pasta atual

1. Verificaram-se o inventário externo, a cópia e o ensaio de recuperação. Confirmou-se que a pasta de trabalho não tinha alterações nos 32 originais e que os únicos ficheiros não acompanhados eram os dois relatórios anteriores.
2. Compararam-se os SHA-256 dos 34 ficheiros locais com os conteúdos dos 34 objetos de ficheiro do commit oficial. Verificaram-se ainda os 32 objetos do commit local original contra o inventário da V4.
3. Criou-se `arquivo/v4-original` e confirmou-se o seu destino **antes** de deslocar a `main`.
4. Atualizou-se apenas a referência `refs/heads/main` com `git update-ref`, exigindo que o valor anterior ainda fosse o commit V4 esperado. Os dois relatórios foram inscritos **apenas no índice**, com `git restore --staged` a partir do commit oficial. Os seus ficheiros em disco já eram idênticos. Não houve `reset --hard`, substituição dos documentos nem checkout entre árvores com conteúdos diferentes.
5. Configurou-se o acompanhamento de `origin/main` e criou-se `development` sem upstream. Voltou a calcular-se o SHA-256 dos 34 ficheiros depois da mudança de branch. Nesse ponto o Git não indicava alterações. O único novo ficheiro de trabalho desta etapa é o presente relatório, criado posteriormente e deixado fora dos commits existentes.

## 3. Integridade e contagens

| Verificação | Ficheiros | Bytes | Resultado |
|---|---:|---:|---|
| `../Nimbus3Dprint-backups/V4-2026-12-08/originais/` vs. inventário | 32 | 4 723 675 | Mesmos caminhos, tamanhos e SHA-256. |
| `../Nimbus3Dprint-backups/V4-2026-12-08/ensaio-recuperacao/` vs. inventário | 32 | 4 723 675 | Mesmos caminhos, tamanhos e SHA-256. |
| Pasta de trabalho antes e depois vs. commit oficial | 34 | 4 764 159 | 34 assinaturas individuais iguais nas três leituras. |
| Saída de publicação de ensaio vs. ficheiros públicos locais | 31 | 4 723 350 | Mesmos caminhos e SHA-256; nenhum ficheiro adicional. |

O inventário individual dos 32 originais mantém-se em `../Nimbus3Dprint-backups/V4-2026-12-08/INVENTARIO_V4_SHA256.csv`. O SHA-256 do próprio CSV foi confirmado: `f5be94d636b3f6decde9b20449590ea7b9aca24519a2535e3691f7889d261758`.

As duas assinaturas que completam o conjunto oficial de 34 são:

| Ficheiro | SHA-256 |
|---|---|
| `RELATORIO_ANALISE_TECNICA_NIMBUS.md` | `67ae664fae76c33b8f76b1252b374894c9c7d9827ae45dbe141909b52510156f` |
| `RELATORIO_IMPLEMENTACAO_ETAPA_1.md` | `fe3874089093ab1bb0371a83052167c4a5d336a4c987a27613886d90c0ad474c` |

Para repetir a comparação de conjunto, ordenar os 34 caminhos do commit por ordem ordinal, usando `/`, e concatenar uma linha por caminho no formato `sha256_em_minúsculas`, dois espaços, caminho e LF. O SHA-256 desse texto UTF-8 foi `81479ed7bd933b9e9d5a76708c9c39662c2a1a9a7c11e537c298a86580e101e1`. O presente relatório não entra nessa referência.

## 4. Estrutura de publicação proposta e ensaio efetuado

**Recomendação:** manter o código e a documentação na estrutura de trabalho atual e gerar uma pasta `dist/` apenas durante a preparação da publicação. O Netlify deve servir **apenas `dist/`**, em vez de servir a raiz. Isto permite manter os relatórios versionados sem os incluir nas próximas versões públicas do site. Não os remove do GitHub nem de publicações anteriores.

Foi ensaiada a seleção por cópia explícita com Bash do Git para Windows, a partir da pasta real do projeto e para uma pasta temporária externa. A saída continha **exatamente** `index.html`, `style.css`, `products.js`, `app.js`, nove `assets/arvore-*.webp` e dezoito `assets/foto-*.webp`. A lista de caminhos foi comparada com os 31 esperados e cada cópia foi validada por SHA-256. Ficaram de fora `LEIA-ME.txt`, os relatórios, `.git`, o inventário e as cópias de segurança. Não se criou `dist/` dentro do projeto.

**Configuração candidata**, para uma alteração futura aprovada. Não foi criado nem aplicado `netlify.toml`:

```toml
[build]
  publish = "dist"
  command = """
    set -eu
    mkdir dist
    mkdir dist/assets
    cp -- index.html style.css products.js app.js dist/
    cp -- assets/*.webp dist/assets/
  """
```

O comando pressupõe uma compilação limpa na raiz e falha caso `dist/` já exista: evita servir conteúdo residual. `dist/` deve ser gerada, não versionada. O padrão `assets/*.webp` pressupõe que essa pasta contém apenas fotografias autorizadas para o site; futuros rascunhos privados devem ficar fora dela. Ao acrescentar uma coleção, rever os caminhos esperados e a contagem de imagens, sem fixar permanentemente o catálogo nos atuais 31 ficheiros.

## 5. Procedimento futuro de atualização automática

**Preparação única, mediante aprovação:**

1. No projeto Netlify **existente**, confirmar a ligação a `stampoxen/nimbus3d`, a branch de produção `main`, o estado das compilações automáticas e o commit da última publicação. Um registo de publicação associado a `main` não basta, por si só, para confirmar que a integração contínua está ativa.
2. Preparar a configuração de publicação seletiva em `development`. Antes de enviar alterações, decidir se serão usadas pré-visualizações de pedidos de integração (*Deploy Previews*) e se devem estar restringidas. Não é necessário ativar publicações automáticas de todas as branches. A versão de teste não deve substituir o endereço oficial.
3. Após autorização de envio, publicar `development` no GitHub e estabelecer o seu upstream com `git push -u origin development`. Recomenda-se exigir revisão antes de integrar alterações na `main`, se as permissões e o plano do repositório o permitirem.

**Por etapa:** trabalhar e testar em `development`; rever `git diff` e os ficheiros a incluir; criar um commit da etapa; enviar a branch após autorização e abrir um pedido de integração de `development` para `main`. Se a pré-visualização estiver ativa, confirmar nela as imagens, a navegação e a lista de ficheiros publicados. Verificar por pedido direto que os relatórios e `LEIA-ME.txt` não são servidos. O objetivo é obter 404 para esses caminhos; uma página inicial devolvida com estado 200 também não satisfaz esse teste.

**Após aprovação da versão oficial:** integrar o pedido em `main`. Com a integração contínua confirmada, essa alteração deverá desencadear a compilação e publicação no Netlify. Verificar o estado da publicação, o SHA efetivamente publicado, a página oficial e uma galeria. Atualizar depois a `main` local por avanço direto (`git pull --ff-only`) e integrar essa `main` na `development` antes da etapa seguinte. Não é necessário reescrever histórico nem usar force push.

**Se uma versão oficial tiver de ser revertida:** preparar uma reversão do commit ou da integração através de um novo commit revisto; a linha oficial mantém o histórico. A branch `arquivo/v4-original` e a cópia externa continuam disponíveis para consultar a V4.

## 6. Limitações e estado de aprovação

O ensaio validou a composição local da pasta pública, não a execução na infraestrutura do Netlify. Não foram alteradas nem verificadas no painel as permissões, as regras de branch, as pré-visualizações ou a configuração efetiva do projeto. O processo automático fica preparado como procedimento, não ativado nesta etapa.

Não houve `push`, publicação, alteração ao website, modificação de fotografias ou início da Etapa 2. A pasta de trabalho do Antigravity mantém-se a mesma.

## 7. Publicação automática de desenvolvimento

### Implementação

A branch ativa foi confirmada como `development`, inicialmente no mesmo commit de `origin/main` (`0b8835c`). A configuração efetiva substitui a proposta Bash da secção 4:

- `scripts/build.py`: comando de compilação em Python 3, apenas com a biblioteca padrão. Copia quatro ficheiros de entrada, a série `arvore-01` a `arvore-09` e a série `foto-01` a `foto-18`. Um WebP adicional em `assets/` não fica público por acidente. Para acrescentar fotografias futuramente, atualizar deliberadamente a lista de publicação.
- `netlify.toml`: na raiz, indica `python3 scripts/build.py` como comando e `dist` como única pasta pública. No Windows, a compilação local equivalente é `python scripts/build.py`.
- `.gitignore`: exclui `dist/`, pastas temporárias da compilação, estado da CLI Netlify, configurações de ambiente locais, ficheiros temporários e cópias de segurança. Os relatórios podem ser versionados; ficam fora do website por não serem entradas da compilação.
- Este relatório integra o mesmo conjunto de alterações de desenvolvimento. O envio autorizado é `git push -u origin development`. Para confirmar o resultado a qualquer momento, comparar `git rev-parse development` com `git ls-remote --heads origin development` e consultar o upstream com `git branch -vv`. A branch de produção não é destino deste comando.

### Testes executados

| Teste | Resultado |
|---|---|
| Compilação limpa e repetição sobre a saída existente | Duas execuções com Python 3.10.6 em modo isolado, com carregamento de pacotes de terceiros desativado (`-I -S`). Sem instalação ou acesso à rede pelo script. |
| Conteúdo público | **31 ficheiros, 4 723 350 bytes.** A lista coincide exatamente com o inventário V4, exceto `LEIA-ME.txt`. Cada SHA-256 foi recalculado e comparado com o CSV de referência; os bytes também coincidem com `origin/main` e a pasta de trabalho. |
| HTTP local com raiz em `dist/` | A página inicial e todos os 31 caminhos públicos serviram o conteúdo esperado. Os três relatórios, `LEIA-ME.txt`, `netlify.toml`, `scripts/build.py` e `.git/config` devolveram **HTTP 404**. |
| Isolamento da seleção | Numa cópia temporária, um WebP não autorizado não foi incluído. Um documento inesperado colocado em `dist/` fez falhar a compilação sem o apagar. A falta de uma fotografia obrigatória também fez falhar o comando, preservando a saída anterior. |
| Git | Verificadas as regras de exclusão para a saída, ficheiros temporários e configuração local. Nenhuma diferença no HTML, CSS, JavaScript funcional ou fotografias relativamente a `origin/main`. |

### Valores a aplicar no painel do Netlify

No **projeto existente**, abrir **Project configuration → Developer settings → Continuous deployment**:

| Local / campo | Valor |
|---|---|
| Repositório ligado | GitHub: `stampoxen/nimbus3d` |
| Estado das compilações | `Active builds` |
| `Branches and deploy contexts` → `Configure` → `Production branch` | Manter `main` |
| `Branch deploys` | `Let me add individual branches` → adicionar `development` → `Save`. Não selecionar `All`. |
| `Deploy Previews` | Não são necessários para o endereço permanente de `development`; manter a política existente. |
| Configuração efetiva em `development` | Raiz do repositório, sem subdiretório de pacote; comando `python3 scripts/build.py`; pasta de publicação `dist`. Comando e pasta já vêm do `netlify.toml` da branch. Não há variáveis ou pacotes a adicionar. |

**Não colocar agora o comando ou `dist` nos campos globais partilhados com `main`.** A versão oficial atual ainda não contém o script. A configuração do ficheiro acompanha a branch e tem precedência sobre as definições equivalentes do painel.

**Primeira validação remota:** em `Deploys`, procurar uma publicação do tipo **Branch deploy** para `development` e confirmar que o SHA coincide com o do GitHub. Se o envio ocorreu antes da ativação da branch e não houver publicação, usar um novo envio autorizado para `development` ou repetir uma publicação já existente **dessa branch**. Não acionar uma compilação de produção como alternativa. Abrir o endereço indicado pelo Netlify (`https://development--<nome-do-projeto>.netlify.app`), verificar uma fotografia e confirmar o 404 dos relatórios. Nas atualizações seguintes, cada envio para `development` deverá atualizar esse endereço. A produção continua associada a `main`.

Os testes HTTP acima foram locais. Não foi feita validação autenticada no painel nem se atesta aqui uma publicação remota bem-sucedida. A exclusão dos relatórios nesta compilação não altera a publicação oficial anterior.

Referências: [Branch deploys](https://docs.netlify.com/deploy/deploy-types/branch-deploys/) e [Build settings](https://docs.netlify.com/build/configure-builds/overview/).
