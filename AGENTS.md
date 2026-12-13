# Instruções Permanentes de Desenvolvimento — Nimbus3Dprint (`AGENTS.md`)

## 1. Contexto da Arquitetura
- O website **Nimbus3Dprint** utiliza **Astro (geração estática)**, alojado no **Netlify**, com código e conteúdos centralizados no GitHub (`https://github.com/stampoxen/nimbus3d.git`).
- Os conteúdos do catálogo (`src/data/**` e imagens em `public/assets/catalogo/**` ou uploads) podem ser editados autonomamente pelo proprietário diretamente no GitHub através do painel administrativo `/admin/` (Sveltia CMS).
- **Nunca assumir que a pasta local contém a versão mais recente do projeto.**

## 2. Procedimento Obrigatório Antes de Qualquer Alteração
Sempre que uma nova sessão de desenvolvimento for iniciada no Antigravity (ou noutra ferramenta local):

1. **Verificar a branch atual e o estado local:**
   - Executar `git status -u` e `git branch -vv`.
   - Trabalhar na branch `development`, salvo autorização expressa em contrário para produção (`main`).
2. **Consultar alterações remotas:**
   - Executar `git fetch origin`.
   - Comparar o histórico local com o remoto (`git rev-list --left-right --count HEAD...origin/development` e `git rev-list --left-right --count HEAD...origin/main`).
3. **Sincronizar de forma segura preservando alterações do Admin:**
   - Se existirem commits remotos novos em `origin/development` (ou conteúdos publicados em `origin/main` após entrada do Admin em produção) e não houver alterações locais em conflito, sincronizar por fast-forward (`git merge --ff-only`) ou merge controlado (`git merge`), **preservando sempre os dados mais recentes introduzidos pelo Admin**.
   - Nunca substituir dados remotos mais recentes por versões locais antigas.
4. **Conflitos ou alterações locais pendentes:**
   - Se existirem alterações locais não guardadas nos mesmos ficheiros ou qualquer conflito de merge, **PARAR imediatamente**, apresentar os ficheiros afetados ao utilizador e aguardar autorização explícita antes de prosseguir.
5. **Validar a compilação:**
   - Executar `npm run build` após sincronizar para garantir que os dados e o site compilam sem erros antes de iniciar novas alterações.

## 3. Regras de Segurança e Restrições Permanentes
- **Operações Git destrutivas proibidas sem autorização expressa:** nunca executar `git reset --hard`, `git clean -fd`, `git push --force`, `git checkout -- .` ou eliminação de branches/backups.
- **Proteção de produção:** nunca alterar, fazer merge ou efetuar push para a branch `main` sem autorização explícita do proprietário.
- **Proteção de credenciais:** nunca guardar passwords, Personal Access Tokens (PAT), chaves privadas ou `client_secret` de OAuth no código, no frontend ou no repositório Git.
- **Proteção de ativos e ficheiros privados:**
  - Nunca eliminar nem recomprimir as 27 fotografias originais (`public/assets/arvore-01..09.webp` e `foto-01..18.webp`) nem os backups em `documentacao/`.
  - Nunca adicionar ficheiros `*.zip`, `NIMBUS logo Natal.jpg`, `node_modules/` ou ficheiros privados à pasta pública `dist/` (adicionar ficheiros aos commits sempre de forma explícita, evitando `git add .`).
