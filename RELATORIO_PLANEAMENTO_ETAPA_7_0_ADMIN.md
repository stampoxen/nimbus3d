# Planeamento da Etapa 7.0 — Painel de Administração Nimbus3Dprint

**Estado:** apenas análise e planeamento. Nenhum código, dependência, conta ou serviço foi alterado/criado.
**Referência:** branch `development`, commit `cc9be72`. Branch `main` intocada (`0b8835c`).

> **Nota sobre fiabilidade da informação.** A pesquisa de documentação foi feita através de pesquisa web assistida (documentação do Sveltia CMS, Decap CMS e Netlify). Algumas respostas eram **contraditórias** (ver §13.4). Tudo o que está marcado **[VALIDAR]** deve ser confirmado num protótipo ou no painel do Netlify/GitHub antes de ser assumido como certo. Nada aqui deve ser lido como garantia.

---

## 1. Análise da arquitetura atual

| Aspeto | Estado atual |
|---|---|
| Framework | Astro 6, `output: "static"`, `trailingSlash: "always"`, única dependência: `astro` |
| Build | `astro build && node scripts/postbuild.mjs` (valida 27 originais e ausência de ficheiros privados) |
| Hospedagem | Netlify, `publish = "dist"`, Node 22 |
| Dados | JSON em `src/data/` (`site.json`, `categories.json`, `products/*.json`), carregados por `src/lib/catalog.js` com `import.meta.glob` — **sem validação de esquema** |
| Imagens | Em `public/assets/` com derivados criados à mão (`capa-*.webp` 600 px, `mini-*.webp`); modelos em `public/assets/catalogo/...` |
| Página de produto | `src/pages/produtos/[slug].astro`: secções **hard-coded** em ordem fixa; algumas condicionadas apenas por "o campo existe" (ex.: `materialText`) |
| Assistente | `QuoteAssistant.astro` já é orientado por dados (`quoteAssistant` no JSON), com `colorMode` single/dual, modelos 0–N, nome configurável |
| Ramos | `development` (trabalho) → `main` (produção). Referências: `arquivo/etapa-5-2`, `arquivo/v4-original` |

**Pontos favoráveis a um CMS:** conteúdo já separado do código em JSON; site 100 % estático (um admin com falha não derruba o site); assistente já parametrizável.

**Lacunas que o admin vai expor (a resolver antes de qualquer interface):**
1. Sem esquema/validação → um JSON mal formado criado pelo admin pode partir o build (o Netlify mantém o deploy anterior, mas o utilizador fica sem publicar). 
2. Secções da página não são ligáveis/desligáveis nem têm título editável.
3. Cores estão duplicadas em cada produto (hex repetido) → não há biblioteca central.
4. Imagens exigem derivados manuais (`capa-`, `mini-`) → um upload simples não chega à página.
5. Homepage (textos, ticker, atelier, banner, ordem de destaques) está no código `.astro`, não em dados.
6. `instagramUsername` já existe em `site.json`, mas contactos/telefone/email não.

---

## 2. As três opções

### Opção A — Sveltia CMS
CMS "git-based" (guarda JSON/Markdown diretamente no GitHub), compatível com o formato de configuração do Decap, servido como página estática em `/admin/`. Sem servidor próprio.
- **Autenticação:** (a) OAuth GitHub via o endpoint OAuth do Netlify (callback `https://api.netlify.com/auth/done`); (b) login manual com *fine-grained Personal Access Token* (permissões *Contents* RW e, se usar fluxo editorial, *Pull requests* RW).
- **Pontos fortes:** interface moderna e rápida (usa GraphQL do GitHub), tema escuro, suporte a JSON, listas ordenáveis (arrastar), `list`/`object` com `types` (tipos variáveis), relações entre coleções, galeria de media no repositório, rascunhos via fluxo editorial.
- **Limitações [VALIDAR]:** **sem campos condicionais nativos** (não há `condition`/`show_if`; a alternativa oficial é `types`); pré-visualização por defeito genérica (personalizável por JavaScript, esforço considerável); otimização de imagens **informação contraditória** (§13.4); projeto mais recente e dependente de poucos mantenedores; personalização visual do admin limitada.

### Opção B — Decap CMS
Antigo Netlify CMS, mantido pela comunidade.
- **Autenticação:** *Git Gateway* (Netlify Identity) está **descontinuado** pelo Netlify (só correções de segurança graves) → para projetos novos usa-se o backend `github` com OAuth proxy (igual ao da Opção A).
- **Pontos fortes:** mais maduro, fluxo editorial estável, pré-visualização personalizável (templates React registados em JS), grande documentação.
- **Limitações:** interface mais pesada/antiquada, mais pedidos à API (REST), também sem campos condicionais nativos **[VALIDAR]**, sem otimização de imagens, evolução lenta.

### Opção C — Painel personalizado (Astro + Netlify Functions + API do GitHub)
Interface própria em `/admin/` com a identidade Nimbus; operações de escrita feitas por funções de servidor que usam um token de **GitHub App** (permissões mínimas) guardado em variáveis de ambiente do Netlify.
- **Autenticação:** login GitHub (OAuth) + lista de utilizadores autorizados no servidor + cookie de sessão assinado (`HttpOnly`, `Secure`, `SameSite`); **toda** a validação e escrita no servidor.
- **Pontos fortes:** campos condicionais, assistente configurável com UI dedicada, pré-visualização fiel (usa os mesmos componentes), pipeline de imagens à medida, aparência Nimbus.
- **Limitações:** é desenvolver e manter um produto: segurança (sessões, CSRF, validação de uploads, limites de taxa), operações atómicas multi-ficheiro (commits via Git Data API), tratamento de conflitos, testes. Funções consomem créditos de computação do Netlify (pequenos, mas existem).

---

## 3. Comparação

Escala: ●●● forte · ●● razoável · ● fraco. Custos em euros/mês.

| Critério | A — Sveltia | B — Decap | C — Painel próprio |
|---|---|---|---|
| Custo inicial | 0 € (software livre) | 0 € | 0 € em licenças; **elevado em tempo de desenvolvimento** |
| Custos recorrentes | 0 € (+ limites Netlify) | 0 € | 0 € + créditos de computação das funções |
| Segurança | ●●● (sem código de servidor próprio; autorização = permissões do GitHub) | ●●● (igual) | ●● (depende da implementação; maior superfície de ataque) |
| Facilidade de utilização | ●●● | ●● | ●●● (se bem feito) |
| Facilidade de manutenção | ●●● (config YAML) | ●●● | ● (código próprio para sempre) |
| Gestão de fotografias | ●● (upload, galeria; otimização **[VALIDAR]**) | ●● (upload; sem otimização) | ●●● (pipeline à medida) |
| Flexibilidade dos campos | ●● (sem condicionais; `types`, listas, relações) | ●● | ●●● |
| Configuração do assistente | ●● (objeto + lista de campos extra; tudo visível) | ●● | ●●● (UI dedicada, campos condicionais) |
| Compatibilidade Astro | ●●● (escreve JSON/ficheiros; Astro lê) | ●●● | ●●● |
| Integração GitHub | ●●● (GraphQL, commits diretos ou PRs) | ●● (REST, mais lento) | ●●● (controlo total) |
| Integração Netlify | ●●● (OAuth Netlify, *deploy previews*) | ●●● | ●● (funções; configuração própria) |
| Rascunhos e publicação | ●● (fluxo editorial via PRs **[VALIDAR]**) | ●●● (fluxo editorial maduro) | ●● (a construir) |
| Pré-visualização | ● – ●● (genérica; custom com esforço; real via *deploy preview*) | ●● (templates custom) | ●●● |
| Limites planos gratuitos | Só os do Netlify/GitHub (§5) | Idem | Idem + computação das funções |
| Dependência de serviços externos | GitHub, Netlify (+ CDN do script, mitigável) | GitHub, Netlify | GitHub, Netlify |
| Complexidade de implementação | Baixa–média | Baixa–média | **Alta** |

---

## 4. Recomendação

**Recomendo a Opção A (Sveltia CMS) com backend GitHub, precedida de uma etapa de preparação dos dados (§13).**

Fundamentos:
1. É a única opção que cumpre simultaneamente "gratuito", "sem manter servidor", "sem créditos de IA no dia a dia" e esforço razoável.
2. A segurança é **delegada ao GitHub**: quem não tem permissão de escrita no repositório não consegue alterar nada, mesmo chamando a API diretamente. Não existe código de servidor nosso para atacar.
3. O trabalho de preparação (esquema, biblioteca de cores, secções em dados, derivados de imagem) é **necessário em qualquer das três opções** e portanto não é desperdiçado se se mudar para a Opção C.
4. Os dois defeitos reais — **sem campos condicionais** e **pré-visualização limitada** — são toleráveis para uma única pessoa que gere um catálogo pequeno: mitiga-se com agrupamento de campos, textos de ajuda e *deploy preview* real.

**Decap (B)** só seria preferível se o fluxo editorial do Sveltia se revelar instável no protótipo. **Painel próprio (C)** só se justifica se, depois de utilizar o Sveltia, a falta de campos condicionais/pré-visualização se tornar realmente impeditiva — nesse caso migra-se por cima do mesmo esquema de dados (risco baixo).

**Abordagem faseada proposta:** protótipo curto do Sveltia (Etapa 7.2) com critérios de aceitação objetivos (§12) antes de investir nos restantes formulários.

---

## 5. Custos previstos e limites dos planos gratuitos

| Serviço | Custo previsto | Limites relevantes |
|---|---|---|
| Sveltia CMS | 0 € | n/a |
| GitHub (repositório existente) | 0 € | API: ~5 000 pedidos/hora por utilizador (largamente suficiente); recomendação de repositório < ~1 GB |
| Netlify (plano Free Legacy confirmado) | 0 € | 300 min de build/mês, 100 GB de largura de banda/mês, 1 build simultâneo, 500 projetos, 1M invocações Edge Functions |
| Netlify OAuth provider | 0 € | Serviço nativo do Netlify, sem funções adicionais nossas |
| Domínio próprio (se existir) | Fora do âmbito | — |

**Plano Netlify confirmado diretamente na conta — Free Legacy (não abrangido pelo modelo de 300 créditos):**
- **Mensalidade:** 0 €.
- **Minutos de compilação:** **300 minutos/mês** (consumo atual: **2 de 300 min**; cada build Astro demora < 1 minuto, permitindo centenas de compilações mensais).
- **Largura de banda:** **100 GB/mês** (consumo atual: **45 MB de 100 GB**).
- **Capacidade adicional:** 1 compilação simultânea, até 500 projetos e 1 milhão de invocações de Edge Functions/mês (renovação no dia 1 de cada mês).

**Boas práticas mantidas apesar da folga generosa do plano Free Legacy:**
1. Manter a possibilidade de guardar rascunhos/produtos ocultos e publicar alterações de forma organizada.
2. Utilizar regra `ignore` ou controlo de commits de documentação quando adequado para evitar compilações redundantes.
3. Continuar a otimizar fotografias em WebP para preservar a rapidez do site móvel e o baixo consumo de largura de banda.

---

## 6. Autenticação e segurança recomendadas

### 6.1 Método recomendado
**Login GitHub através do OAuth do Netlify, com uma conta GitHub dedicada de editor** (ex.: uma conta "nimbus-editor" com 2FA) adicionada como *collaborator* **apenas** neste repositório.

Porquê uma conta dedicada: um *OAuth App* clássico do GitHub emite tokens com âmbito `repo`, que dá acesso a **todos** os repositórios a que a conta tem acesso. Se usar a sua conta pessoal e esta tiver outros repositórios, o token do admin teria alcance a mais. Com uma conta dedicada, o alcance fica limitado a este repositório.

**Alternativa mais restrita:** *fine-grained PAT* limitado a este repositório (Contents RW + Pull requests RW), com expiração. Prós: permissões mínimas reais. Contras: o token tem de ser renovado e colado no login; fica guardado no navegador (**usar só em dispositivos de confiança**; **[VALIDAR]** como o Sveltia o armazena).

### 6.2 O que garante que um visitante não altera o catálogo
- `/admin/` é uma página estática pública **sem poder nenhum**; sem token GitHub válido com escrita no repositório não existe nenhuma operação possível.
- Não há tokens, passwords ou segredos no frontend nem no repositório. O *Client Secret* do OAuth App fica **só** na configuração do Netlify.
- Não há autenticação "simulada" (localStorage/password em JS).
- Proteção de `main`: *branch protection* (sem *force push*, sem apagar o ramo) — **[VALIDAR]** compatibilidade com o fluxo do CMS ao ativar "exigir PR".

### 6.3 Medidas adicionais
- Cabeçalhos em `netlify.toml` para `/admin/*`: `X-Robots-Tag: noindex`, `X-Frame-Options: DENY`, `Referrer-Policy`, CSP restritiva.
- **Não carregar o CMS de um CDN sem controlo** (`unpkg.com/@sveltia/cms`): fixar versão exata e, de preferência, **servir o ficheiro a partir do próprio site** (cópia versionada no repositório) para eliminar risco de cadeia de fornecimento.
- Validação de dados no *build* (esquema Zod do Astro) → conteúdo inválido não chega a produção.
- Uploads: aceitar só `webp/jpg/png`, limite de tamanho, **nunca SVG** de utilizadores; nomes de ficheiro normalizados.
- Textos de "secções personalizadas": só texto/Markdown simples, **sem HTML nem scripts**.
- 2FA obrigatório na conta GitHub (e na conta Netlify).
- Recuperação: todo o histórico é Git (`git revert` / restauro de versão); ver §9.

---

## 7. Arquitetura do painel Admin (proposta)

```
Editor (browser) ──► /admin/ (Sveltia, estático, config.yml)
        │ OAuth GitHub (via Netlify)            ┌──────────────┐
        └──────────────► GitHub API ◄──────────►│  Repositório  │
                           commits/PRs          │ development / │
                                                │ main          │
                                                └──────┬───────┘
                                       webhook Netlify │
                                                       ▼
                         Branch deploy / Deploy preview (0 créditos)
                         Deploy de produção (15 créditos) ← só ao publicar
```

**Coleções do CMS (config.yml):**
| Coleção | Tipo | Ficheiros |
|---|---|---|
| Produtos | pasta | `src/data/products/*.json` |
| Categorias | pasta | `src/data/categories/*.json` (migração do atual `categories.json` único) |
| Cores (biblioteca) | pasta | `src/data/colors/*.json` |
| Avaliações | pasta | `src/data/reviews/*.json` |
| Definições do site | ficheiro | `src/data/site.json` (Instagram, contactos, época) |
| Página inicial | ficheiro | `src/data/home.json` (hero, ticker, atelier, contacto, destaques, banner) |
| Fotografias | media | `src/assets/uploads/` (ver §10) |

**Código do site:** `[slug].astro` passa a ser **data-driven** (lê `sections.*`); `QuoteAssistant.astro` generalizado (§11); `catalog.js` passa a resolver referências (cores → hex, categorias).

---

## 8. Fluxo GitHub → Netlify

### 8.1 Fase de desenvolvimento (até ao lançamento oficial)
- CMS configurado com `branch: development` e `publish_mode: simple`.
- Cada gravação = commit em `development` → *branch deploy* (0 créditos). **`main` nunca é tocada.**

### 8.2 Fase de produção (depois do lançamento)
- CMS com `branch: main` e `publish_mode: editorial_workflow` **[VALIDAR]** no Sveltia.
  - **Rascunho** = *pull request* aberto (ramo `cms/...`) → *deploy preview* real e gratuito para pré-visualizar.
  - **Publicar** = *merge* do PR → **1 deploy de produção** (15 créditos).
- Boa prática: agrupar várias alterações antes de publicar (limite ≈ 20 publicações/mês).
- Alternativa se o fluxo editorial falhar: o CMS grava em `development` (simple) e a promoção é um único *merge/PR* `development → main` iniciado pelo GitHub (3 cliques) — mantém o isolamento mas exige abrir o GitHub.

### 8.3 Dois tipos de "rascunho" (não confundir)
| Mecanismo | Para quê |
|---|---|
| Campo `status: draft/published/hidden` no produto | Produto preparado **mas não visível** no site público (ex.: Árvore da Vida, Molduras); vai para produção sem aparecer |
| Fluxo editorial (PR) | Alterações em curso que **ainda não** foram enviadas para produção |

### 8.4 Evitar builds desnecessários
`ignore` no `netlify.toml` para saltar builds quando o commit só toca em `RELATORIO_*.md`, `documentacao/`, `AGENTS.md`, etc.

### 8.5 Sincronização de conteúdos de produção com `development`
- **Separação de caminhos:** o admin só escreve em `src/data/**` e `src/assets/uploads/**`. O código vive em `src/components`, `src/pages`, `src/lib`, `src/styles`, `scripts`. Os conflitos tornam-se raros.
- **Regra de ouro:** antes de qualquer trabalho de código, `development` recebe `main` (merge, nunca *rebase* forçado) → o código novo é sempre testado sobre os conteúdos mais recentes.
- **Alterações de esquema:** (1) congelar o admin (aviso), (2) integrar `main` em `development`, (3) migrar JSON + código em conjunto, (4) validar build, (5) PR `development → main`, (6) descongelar. Se não houver *freeze*, o esquema antigo e o novo podem coexistir só se a mudança for retrocompatível (campos novos opcionais com valor por defeito).
- Em conflito real (mesmo ficheiro de conteúdo alterado em ambos): **parar e pedir decisão**; nunca resolver à pressa.

---

## 9. Sincronização com o computador local (`AGENTS.md`)

O Admin passa a ser uma **segunda fonte de commits**; a pasta local pode ficar desatualizada. O `AGENTS.md` (a criar na Etapa 7.6) deve impor, antes de qualquer alteração:

1. `git status` — confirmar ramo e alterações pendentes (staged/unstaged/untracked).
2. `git fetch --all --prune`.
3. Comparar `HEAD` com `origin/<ramo>` e `origin/main` (`git log --oneline HEAD..origin/<ramo>`; `git rev-list --left-right --count`).
4. Se existirem commits do Admin em `origin/main` ou `origin/development`: **integrar por merge/fast-forward**, nunca sobrescrever.
5. Alterações locais pendentes: relatar e **pedir decisão** antes de integrar (stash só com autorização, nunca descartar).
6. **Proibido:** `reset --hard`, `clean -fd`, `push --force`, apagar ramos, `checkout --` que descarte trabalho.
7. Conflitos → parar, mostrar ficheiros e diferenças, pedir autorização.
8. Nunca assumir que a pasta local é a versão mais recente; nunca tocar em `main` sem autorização explícita.
9. Ignorar/não versionar: `*.zip`, `NIMBUS logo Natal.jpg`, `dist/`, `node_modules/`.
10. Depois de integrar: correr `npm run build` e só então começar.

*(Rascunho completo no Anexo A.)* Complemento opcional: `scripts/sync-check.mjs` só de leitura que imprime o estado e termina com erro se houver divergência.

---

## 10. Gestão de fotografias

### 10.1 Problema atual
Cada imagem nova exige derivados manuais (`capa-*.webp`, `mini-*.webp`) e caminhos em `public/`. Num admin, o utilizador só carrega **uma** imagem.

### 10.2 Proposta
- Uploads para `src/assets/uploads/produtos/<slug>/...`.
- Um componente `<Img>` baseado em `astro:assets` (o `sharp` já acompanha o Astro — **sem dependências novas** **[VALIDAR]** no build do Netlify) gera **no build** os tamanhos necessários (miniatura 96, cartão 600, galeria 1114, original limitado a ~2000 px) em WebP.
- Metadados no JSON: `src`, `alt` (obrigatório), `kind` (principal/ambiente/detalhe).
- Fotografia principal = `images.main`; galeria = lista ordenável (arrastar); substituir = novo upload no mesmo item; remover = apagar item (o ficheiro pode ser apagado num passo de limpeza).
- Imagens dos modelos: campo próprio, com indicação "PNG/WebP com fundo transparente recomendado".

### 10.3 Pontos de atenção
- **Originais intocáveis:** as 27 fotografias e as 5 imagens de modelo atuais **não são migradas à força**; o novo pipeline convive com os caminhos antigos (compatibilidade) e a migração é opcional.
- **Fundo transparente:** a remoção de fundo feita nas Etapas 6.1/6.3 foi por script; no admin **não** haverá remoção automática (qualidade variável) → carregar já com transparência.
- **Peso do repositório:** limite de tamanho por upload (ex.: 5 MB) e recomendação de resolução; build otimiza o que é servido. **[VALIDAR]** se o Sveltia redimensiona antes do upload (informação contraditória).
- Tempo de build aumenta com o nº de imagens (cache do Astro ajuda); está longe de ser problema para ~100 imagens.

---

## 11. Gestão de secções e assistentes

### 11.1 Secções da página
Cada secção passa a ter `enabled` + `title` (+ conteúdo próprio). O template só renderiza se `enabled` e se houver conteúdo → **sem espaços vazios**.

Secções: Modelos, Tamanhos, Cores, Acabamentos, Material, Personalização, "Cria o teu pedido", Avaliações, Produtos relacionados.

**Secções personalizadas** (`customSections`): lista de blocos `{título, texto (Markdown simples), posição}`. **Viável e recomendado** (baixo risco), com Markdown **sem HTML**. Posição escolhida de uma lista ("depois de Material", etc.).

### 11.2 Distinguir página vs. assistente (requisito explícito)
| O quê | Onde se configura | Efeito |
|---|---|---|
| `sections.sizes.enabled = false` | Secções da página | Esconde a caixa informativa de tamanhos **na página** |
| `quoteAssistant.sizeSelector = false` | Assistente | Remove o campo Tamanho **do assistente** |
São independentes: é possível mostrar tamanhos na página e não os pedir no assistente, e vice-versa. As **opções** (lista de tamanhos/modelos/cores) são **uma só fonte de dados** por produto; cada interface decide se as mostra.

### 11.3 Assistente configurável
Campos propostos em `quoteAssistant`:
- `enabled`; textos do cartão (título, descrição, botão, nota).
- `modelSelector`: `auto` (aparece se ≥ 2 modelos) / `on` / `off`.
- `sizeSelector` (bool); `colorMode`: `none` | `single` | `dual` (+ rótulos "Cor", "Cor principal/secundária").
- `nameField`: `enabled`, `label`, `required`, `placeholder`, `maxLength`.
- `quantity`: `enabled`, `min`, `max`.
- `itemSingular` / `itemPlural` / `unitTitle`.
- **`extraFields`** (lista): `{id, label, type: text|textarea|date|select, required, placeholder, options[]}` — permite datas, frases, nomes adicionais. **Viável**, com validação por tipo.
- Mensagem: `intro`, `outro`, e `lines` (lista ordenada de campos a incluir e a etiqueta de cada um). **Sem templates livres/código**, para manter segurança e previsibilidade.
- Persistência `sessionStorage` continua por produto; esquema versionado (`v2`) com migração dos dados antigos.

**Regressão obrigatória:** os três assistentes atuais têm de produzir **mensagens idênticas** às de hoje (testes automáticos comparando saída antes/depois).

Limitação do Sveltia: não esconde campos condicionalmente (ex.: "rótulo da cor secundária" aparece mesmo com `colorMode = single`). Mitigação: agrupar em objeto "Assistente de orçamento" com textos de ajuda ("só se aplica se…"); o código ignora campos não aplicáveis.

---

## 12. Modelo de dados proposto

```jsonc
// src/data/products/<slug>.json
{
  "slug": "patinhas-personalizadas",
  "status": "published",            // draft | published | hidden
  "order": 3,
  "featured": true,
  "category": "patinhas",           // referência
  "title": "…", "shortDescription": "…", "description": "…",
  "price": { "mode": "none",        // none | fixed | from
             "value": null, "promoValue": null, "label": "" },
  "availability": "available",      // available | on_request | unavailable
  "images": {
    "main":   { "src": "…", "alt": "…" },
    "gallery":[ { "src": "…", "alt": "…", "kind": "ambiente" } ]
  },
  "models": [ { "id": "patinha-cao", "name": "…", "description": "", "image": {…}, "active": true } ],
  "sizes":  [ { "id": "normal", "name": "Normal", "dimensions": "8 cm", "description": "", "active": true } ],
  "colors": ["branco","dourado","verde","vermelho","cinzento"],   // ids da biblioteca
  "sections": {
    "models":        { "enabled": true,  "title": "Modelos disponíveis" },
    "sizes":         { "enabled": true,  "title": "Tamanhos disponíveis", "note": "…" },
    "colors":        { "enabled": true,  "title": "Cores disponíveis",   "note": "…" },
    "finishes":      { "enabled": true,  "title": "Acabamentos", "text": "…" },
    "material":      { "enabled": true,  "title": "Material",    "text": "…" },
    "customization": { "enabled": true,  "title": "Personalização", "text": "…" },
    "quote":         { "enabled": true },
    "reviews":       { "enabled": false, "title": "Avaliações" },
    "related":       { "enabled": true,  "title": "Produtos relacionados", "slugs": [] }
  },
  "customSections": [ { "title": "…", "body": "…", "after": "material" } ],
  "quoteAssistant": { /* ver §11.3 */ },
  "seo": { "title": "", "description": "" }
}
```
```jsonc
// src/data/colors/dourado.json
{ "id": "dourado", "name": "Dourado", "hex": "#c9a456", "active": true, "order": 2 }
// src/data/reviews/<id>.json  (apenas introduzidas pelo proprietário, nunca fictícias)
{ "product": "bolas-de-natal-personalizadas", "author": "…", "rating": 5, "text": "…", "date": "…", "approved": true }
// src/data/home.json: hero (eyebrow, título, texto, botão), banner (imagem+alt), ticker[], atelier{…}, contacto{…}, destaques[slugs ordenados]
```
**Cores "dual" de produtos antigos** (ex.: "Branco + Dourado" na Árvore Encantada) são combinações: modeladas como `colorCombos: [{name, primary, secondary}]` em vez de cores simples. **Decisão a tomar** (§14).

**Validação:** `src/content.config.ts` com esquemas Zod do Astro (coleções com *glob loader*) → o build falha com mensagem clara se um JSON for inválido (o Netlify mantém o deploy anterior).

**Compatibilidade:** campos novos opcionais com valores por defeito = esquema atual continua a funcionar durante a migração.

---

## 13. Plano de implementação por etapas

| Etapa | Objetivo | Entregas principais | Complexidade (estimativa) |
|---|---|---|---|
| **7.1 Fundações de dados** | Preparar o site para ser editado por dados, **sem alteração visual** | Esquemas Zod; biblioteca de cores; categorias em ficheiros; `sections`/`customSections` com renderização condicional; assistente generalizado (`colorMode: none`, `extraFields`, mensagem configurável); `home.json` e `site.json` expandido; testes de regressão (HTML e mensagens idênticos) | **Alta** (≈ 2–4 sessões) |
| **7.2 Protótipo CMS** | Provar a viabilidade e decidir A/B/C | `/admin/` Sveltia (versão fixa, servida localmente), OAuth/conta de editor, cabeçalhos de segurança, coleção Produtos (um produto completo), teste de rascunho/preview | **Média** (≈ 1–2) |
| **7.3 Produtos e fotografias** | Gestão completa de produtos | Todas as coleções de produto; upload/ordenação/alt; modelos/tamanhos/cores; secções on/off; secções personalizadas; pipeline de imagens (`astro:assets`) | **Alta** (≈ 2–4) |
| **7.4 Assistente no admin** | Configurar o assistente | Formulário completo; `extraFields`; testes dos 3 assistentes + novos cenários | **Média–Alta** (≈ 2–3) |
| **7.5 Gestão do site** | Categorias, home, Instagram, contactos, banner, avaliações, destaques, ordem das categorias | Coleções restantes; páginas de avaliações (só dados reais) | **Média** (≈ 1–2) |
| **7.6 Publicação e operação** | Fluxo seguro e documentação | Fluxo editorial/PRs, *deploy previews*, regra `ignore`, `AGENTS.md`, `scripts/sync-check`, política de backup, manual do utilizador em PT, passar CMS para `main` após lançamento | **Média** (≈ 1–2) |
| **7.7 (opcional)** | Fechar lacunas de UX | Pré-visualização personalizada ou mini-painel próprio (Opção C) se necessário | **Alta** (só se justificado) |

**Critérios de aceitação do protótipo (7.2) — decidem a continuação com o Sveltia:**
1. Login e escrita funcionam só para a conta autorizada; sem login não escreve.
2. Editar, criar, duplicar, apagar e **ordenar** produtos; ordenar galeria.
3. Rascunho → *deploy preview* → publicar funciona sem tocar em `main` na fase de desenvolvimento.
4. Upload de imagem acaba na página sem passos manuais.
5. Campos de "secções" e "assistente" usáveis por quem não programa.
6. Nenhum JSON inválido chega a produção.

Se 3 ou 5 falharem: avaliar Decap (B) ou migrar para C.

---

## 14. Riscos e limitações

| # | Risco | Mitigação |
|---|---|---|
| 1 | **Gestão de minutos de build no Netlify (300 min/mês no Free Legacy)** | Cada build Astro demora ~10–25 s no servidor; agrupar alterações quando conveniente e manter imagens otimizadas |
| 2 | Sem campos condicionais no Sveltia | Agrupamento + ajuda; ignorar campos não aplicáveis; Etapa 7.7 se necessário |
| 3 | Pré-visualização genérica | *Deploy preview* real (rascunho) |
| 4 | Fluxo editorial do Sveltia pode não estar maduro **[VALIDAR]** | Protótipo 7.2; alternativa `development → main` por PR; Decap |
| 5 | Projeto dependente de poucos mantenedores | Versão fixada e servida localmente; esquema de dados independente do CMS (migrável) |
| 6 | Token OAuth com âmbito amplo | Conta de editor dedicada; ou PAT *fine-grained*; 2FA |
| 7 | Conflitos entre commits do Admin e trabalho local | Caminhos separados; `AGENTS.md`; fluxo `main → development` |
| 8 | Alterações de esquema com conteúdo em produção a mudar | Campos opcionais, *freeze*, migração conjunta |
| 9 | Repositório a crescer com fotografias | Limite por upload; pipeline; revisão periódica |
| 10 | JSON inválido por edição manual do admin | Esquema Zod no build; deploy anterior mantém-se |
| 11 | Perda de dados por apagar produto | Confirmação; histórico Git; `status: hidden` como alternativa a apagar |
| 12 | Utilizador final confuso com "preview" vs "publicar" | Manual curto em PT com capturas (Etapa 7.6) |
| 13 | Largura de banda de imagens a consumir créditos | Derivados otimizados, `loading` adequado |

Limitações assumidas: um único editor (ou poucos); sem aprovação por perfis; sem gestão de encomendas, pagamentos ou contas de clientes; avaliações apenas introduzidas pelo proprietário.

### 14.1 Informação contraditória/por confirmar
- Sveltia: fluxo editorial "totalmente suportado" (uma fonte) vs. historicamente em desenvolvimento; **confirmar no protótipo**.
- Sveltia: otimização de imagens "integrada" (uma fonte) vs. "inexistente" (outra); **assumir que não existe** e usar o pipeline do Astro.
- Netlify: confirmado pelo proprietário o plano **Free Legacy** (0 €/mês, 300 min de build/mês, 100 GB de tráfego/mês; não abrangido pelo plano de 300 créditos).
- `sharp`/`astro:assets` no build do Netlify: expectável, **confirmar com um build de teste**.

---

## 15. Decisões que necessitam da sua aprovação

1. **Solução:** aprova Sveltia CMS como base (com protótipo de validação), mantendo Decap e painel próprio como alternativas?
2. **Autenticação:** conta GitHub **dedicada de editor** + OAuth via Netlify (recomendado) **ou** *fine-grained PAT*? Aceita criar uma conta GitHub para o efeito (a criação seria feita por si)?
3. **Fluxo de ramos:** (a) fase de desenvolvimento → CMS em `development`; (b) pós-lançamento → CMS em `main` com fluxo editorial/PR. Concorda?
4. **Política de publicações:** aceita publicar em lotes, com limite prático de ≈ 20 deploys/mês no plano Free (a confirmar), em vez de publicar a cada gravação?
5. **Netlify:** pode confirmar no painel que tipo de plano (créditos vs. legado) tem e se os *branch deploys*/*deploy previews* estão ativos?
6. **Imagens:** aprova mover para o pipeline `astro:assets` (novos uploads em `src/assets/uploads/`), mantendo os ficheiros antigos intocados e a migração dos existentes opcional?
7. **Combinações de cores** (ex.: "Branco + Dourado"): modelar como `colorCombos` separadas das cores simples?
8. **Secções personalizadas:** só texto/Markdown sem HTML — aceita?
9. **Campos extra no assistente** (data, frase, nomes adicionais): incluir já na 7.4 ou deixar para depois?
10. **Avaliações:** só dados introduzidos manualmente por si, ativadas apenas quando existirem avaliações reais — confirma?
11. **Preços:** estrutura preparada (`none/fixed/from` + promoção); formato de apresentação (ex.: «12,50 €», «desde 12,50 €») — confirma?
12. **Backups:** além do Git, quer um export periódico (ex.: cópia do repositório em ZIP guardada fora do site)?
13. **Etapa seguinte:** autoriza iniciar a **7.1 (fundações de dados, sem alteração visual)**? (Sem a 7.1, nenhuma das três opções é viável.)

**Nenhuma implementação será iniciada sem a sua aprovação.**

---

## Anexo A — Rascunho do `AGENTS.md` (a criar na Etapa 7.6; não criado agora)

```markdown
# Instruções permanentes para agentes — Nimbus3Dprint

## Contexto
- Site Astro estático no Netlify. Conteúdo (src/data/**, src/assets/uploads/**) pode ser alterado
  pelo painel /admin/ diretamente no GitHub. A pasta local NÃO é necessariamente a versão mais recente.

## Antes de QUALQUER alteração
1. `git status` e `git branch --show-current` — indicar ramo e alterações pendentes.
2. `git fetch --all --prune`.
3. Comparar HEAD com origin/<ramo atual> e origin/main:
   `git rev-list --left-right --count HEAD...origin/<ramo>`; `git log --oneline HEAD..origin/<ramo>`.
4. Se houver commits remotos novos (incl. do Admin): integrar com `git merge --ff-only` ou `git merge`
   (nunca rebase de histórico partilhado).
5. Se existirem alterações locais pendentes ou conflitos: PARAR, mostrar o estado e pedir autorização.
6. Depois de integrar: `npm run build` antes de começar.

## Proibido sem autorização explícita
- `git reset --hard`, `git clean`, `git push --force`, apagar ramos, descartar alterações locais.
- Alterar ou fazer push para `main`; publicar em produção.
- Eliminar ou modificar as fotografias originais e backups.
- Versionar `*.zip`, `NIMBUS logo Natal.jpg`, `dist/`, `node_modules/`.
- Guardar tokens/segredos no repositório.

## Alterações de esquema de dados
- Só com campos novos opcionais (retrocompatíveis) ou com migração conjunta e aviso para congelar o Admin.
- Integrar `main` em `development` ANTES de migrar; validar build e regressões.

## Commits
- Adicionar ficheiros explicitamente (nunca `git add .`); mensagens em português; só no ramo indicado.
```

## Anexo B — Fontes consultadas (por pesquisa web assistida)
Documentação do Sveltia CMS (sveltiacms.app e repositório), documentação do Decap CMS (decapcms.org) e anúncios do Netlify sobre Git Gateway/Identity e planos por créditos. **Confirmar diretamente nas páginas oficiais antes de adotar** os valores marcados **[VALIDAR]**.
