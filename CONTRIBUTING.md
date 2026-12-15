# Guia de contribuição

Este guia explica o fluxo de trabalho do repositório: como criar uma branch, fazer commits, abrir um Pull Request, revisar o próprio trabalho e juntar as mudanças na `main`.

O projeto começou em um trabalho acadêmico e continua nesse meio, com outro foco. Mesmo com uma pessoa só, o fluxo tenta seguir o de um projeto real: branches curtas, PRs pequenos e revisão antes do merge.

## Terminologia

| Termo                 | O que é                                                                      |
| --------------------- | ---------------------------------------------------------------------------- |
| **Repositório**       | A pasta do projeto com todo o histórico de mudanças                          |
| **Clone**             | Baixar uma cópia do repositório para o seu computador                        |
| **Branch**            | Uma "linha de trabalho" separada. Você mexe nela sem afetar a `main`         |
| **Commit**            | Um "ponto salvo" com as mudanças e uma mensagem explicando o que mudou       |
| **Push**              | Enviar seus commits do computador para o GitHub                              |
| **Pull**              | Trazer do GitHub as mudanças que outras pessoas fizeram                      |
| **Pull Request (PR)** | Um pedido para juntar sua branch na `main`, com revisão                      |
| **Merge**             | Juntar a sua branch na `main`                                                |
| **Squash**            | Forma de juntar em que todos os seus commits viram **um só** na `main`       |
| **Conflito**          | Duas pessoas mudaram o mesmo trecho; o Git pede para você escolher qual fica |
| **Tag**               | Marcador de uma versão em um commit específico (ex.: `v1.0.0`)               |
| **Release**           | Página do GitHub que publica uma tag com as notas da versão                  |

## Regras da `main`

- Nada entra na `main` sem Pull Request: não existe push direto nem `force push`.
- O único método de merge é **Squash and merge**, e o histórico é linear.
- Comentários abertos no PR precisam estar resolvidos antes do merge.
- Os checks `ci` (formatação, lint, testes e validação dos workflows), `pr-title` (padrão do título), `e2e` (testes de navegador e acessibilidade) e `lighthouse` (desempenho, SEO e boas práticas) precisam passar, e o resultado do CodeQL não pode ter alertas de severidade alta ou maior.
- A branch precisa estar atualizada com a `main` antes do merge.
- Não há aprovação obrigatória: o GitHub não permite que o autor aprove o próprio PR. A revisão é a autorrevisão descrita no passo 7.

## Preparar o ambiente

Requer Node 24 ou superior (o `.nvmrc` fixa a versão usada) e pnpm. A versão do pnpm vem do campo `packageManager` do `package.json`.

```bash
pnpm install
```

O `pnpm install` também ativa os hooks do Git (Husky).

## O que roda sozinho nos commits e pushes

| Quando       | O que roda                                                      | Para quê                                               |
| ------------ | --------------------------------------------------------------- | ------------------------------------------------------ |
| `git commit` | `lint-staged`: Prettier, ESLint e Stylelint nos arquivos staged | Impedir que código fora do padrão entre no histórico   |
| `git commit` | `commitlint` na mensagem                                        | Garantir o formato `tipo: descrição`                   |
| `git push`   | `pnpm lint`, `pnpm format:check` e `pnpm test:coverage`         | Pegar no seu computador o que o `ci` pegaria no GitHub |

Dois cuidados:

- O `pnpm lint` valida o HTML gerado e lê a pasta `dist/`. Se ela não existir ou estiver velha, rode `pnpm build` antes do push.
- O `lint-staged` também confere os tipos dos arquivos `.ts` staged. Se você estiver no meio de uma migração, com arquivos meio prontos staged, o commit falha. Faça o `git add` só do que está completo.

Os limites mínimos de cobertura ficam em `vitest.config.js` (globais e por pasta). Se uma mudança legítima derrubar a cobertura de uma pasta, ajuste o limite no mesmo PR e explique o motivo.

## Fluxo de trabalho

Execute as etapas **sempre na sequência abaixo**.

### 1. Atualize a `main`

```bash
git switch main
git pull
```

### 2. Crie a sua branch

O nome segue o padrão `tipo/descricao-curta` (minúsculas, sem acento, com hífen). A descrição deve dizer o que a branch faz, em português natural. Evite traduções literais de termos em inglês.

```bash
git switch -c feat/pagina-sobre
```

| Tipo       | Quando usar                                | Exemplo               |
| ---------- | ------------------------------------------ | --------------------- |
| `feat`     | Página ou funcionalidade nova              | `feat/carrossel-home` |
| `fix`      | Correção de erro                           | `fix/menu-celular`    |
| `perf`     | Melhoria de desempenho                     | `perf/imagens-webp`   |
| `a11y`     | Acessibilidade                             | `a11y/foco-menu`      |
| `style`    | Só aparência (CSS) ou formatação do código | `style/cores-header`  |
| `refactor` | Reorganizar sem mudar o resultado          | `refactor/css-botoes` |
| `test`     | Testes                                     | `test/vitest`         |
| `docs`     | Documentação e textos do repositório       | `docs/readme`         |
| `ci`       | Automações (GitHub Actions)                | `ci/github-actions`   |
| `chore`    | Configuração, ferramentas, manutenção      | `chore/tooling-base`  |

### 3. Veja o que você mudou

```bash
git status
git diff
```

`git status` lista os arquivos alterados. `git diff` mostra linha por linha o que mudou. Confira se só tem o que você queria.

### 4. Confira localmente e faça o commit

Antes de commitar, rode o que se aplica à mudança:

```bash
pnpm build               # gera o dist/ (necessário para o lint:html e o e2e)
pnpm check               # tipos e componentes Astro
pnpm lint                # ESLint, Stylelint, html-validate e knip
pnpm format:check        # formatação
pnpm test:coverage       # testes unitários e limites de cobertura
pnpm test:e2e            # navegador e acessibilidade (faz o build antes)
```

Depois, o commit:

```bash
git add src/pages/sobre.astro public/css/pages/sobre.css
git commit -m "feat: cria estrutura da página Sobre"
```

- Prefira `git add` com os **nomes dos arquivos**. Evite `git add .` sem antes olhar o `git status`.
- A mensagem do commit tem o formato `tipo: o que foi feito`, e o `commitlint` recusa tipos fora da lista da etapa 2:

| Ruim            | Bom                                    |
| --------------- | -------------------------------------- |
| `alterações`    | `feat: cria estrutura da página Sobre` |
| `ajeitei o css` | `style: ajusta espaçamento do header`  |
| `arrumando`     | `fix: corrige link do menu no celular` |

Pode fazer vários commits na mesma branch. Cada um deve ter um objetivo, e cada mudança diferente vai em um commit separado.

### 5. Envie para o GitHub

Na primeira vez da branch:

```bash
git push -u origin feat/pagina-sobre
```

Nas próximas vezes, basta `git push`. O push roda o lint, a formatação e a cobertura, então pode levar alguns segundos.

### 6. Abra o Pull Request

1. No GitHub, clique no botão verde **Compare & pull request** que aparece no repositório.
2. **Título do PR:** use o padrão `tipo: descrição`. **O título vira a mensagem do commit na `main`**, então escreva com cuidado. Exemplo: `feat: adiciona página Sobre`.
3. Preencha as seções do modelo que aparece (o que muda, por quê, páginas ou áreas afetadas, como testar e decisões e trade-offs). Apague as seções que não se aplicam.
4. Clique em **Create pull request**.

O Cloudflare gera automaticamente um **link de prévia** do seu PR, que aparece como comentário ou check na página do PR em 1 a 2 minutos. Você abre esse link para testar sem baixar nada.

### 7. Revise o seu próprio PR

Antes do merge, revise como se o código fosse de outra pessoa:

1. Abra o **link de prévia** e teste no computador e no celular (ou reduza a janela para 360 px).
2. Na aba **Files changed**, leia o diff inteiro. Para comentar uma linha, clique no `+` ao lado dela. Quando resolver um comentário, clique em **Resolve conversation**.
3. Confira que os checks do PR estão verdes: Cloudflare Pages, `ci`, `pr-title`, CodeQL, `gitleaks`, `audit`, `e2e` e `lighthouse`.
4. Se achar um problema, **edite na mesma branch**, faça novos commits e rode `git push`. O PR atualiza sozinho. Não abra PR novo.

### 8. Merge

Com a prévia conferida e os checks verdes, clique em **Squash and merge**. A mensagem do commit deve ser **só o título do PR** (é o padrão do repositório). A branch é apagada sozinha no GitHub.

Se o botão pedir para atualizar a branch, use **Update branch** e espere os checks rodarem de novo.

### 9. Sincronize a `main` e limpe a branch local

```bash
git switch main
git pull
git branch -D feat/pagina-sobre
git fetch --prune
```

Para a próxima tarefa, comece de novo do passo 2 com **uma branch nova**. Não reaproveite a branch antiga.

## Versionamento e releases

As versões seguem o [SemVer](https://semver.org/lang/pt-BR/) (`MAJOR.MINOR.PATCH`) e são geradas pelo [release-please](https://github.com/googleapis/release-please) a partir dos **títulos dos PRs**, que viram os commits da `main`.

| Título do PR                       | Efeito na versão                               | Exemplo de versão |
| ---------------------------------- | ---------------------------------------------- | ----------------- |
| `feat:`                            | Sobe a **minor**                               | `1.0.0` → `1.1.0` |
| `fix:`                             | Sobe a **patch**                               | `1.1.0` → `1.1.1` |
| `feat!:` ou `BREAKING CHANGE:`     | Sobe a **major**                               | `1.1.1` → `2.0.0` |
| `a11y`, `perf`, `refactor`, `docs` | Não geram versão sozinhos, entram no CHANGELOG | -                 |
| `style`, `test`, `ci`, `chore`     | Não geram versão e ficam fora do CHANGELOG     | -                 |

Os tipos que não geram versão ficam guardados e entram na próxima versão que um `feat` ou `fix` provocar. Se uma correção de acessibilidade ou de desempenho precisa de uma versão própria, use `fix:` no título.

### Como uma versão é publicada

1. Depois de cada merge na `main`, o workflow **Release** mantém aberto um PR chamado `chore(main): release X.Y.Z`, com o `CHANGELOG.md` e a versão do `package.json` atualizados.
2. Quando quiser publicar uma versão, faça **Squash and merge** nesse PR. O merge cria a tag `vX.Y.Z` e a página da Release no GitHub.
3. O **deploy do site é independente**: o Cloudflare publica a cada merge na `main`, com ou sem release.

## Como revisar o PR de outra pessoa

Quando houver colaboradores, o autor escolhe quem revisa em **Reviewers**, e o revisor segue estes passos:

1. Abra o **link de prévia** do PR e teste no computador e no celular (ou reduza a janela para 360 px).
2. Na aba **Files changed**, leia o código. Para comentar uma linha, clique no `+` ao lado dela.
3. Peça ao autor para **explicar o que fez**. Isso garante que mais de uma pessoa entende cada parte do site.
4. Quando estiver tudo certo, clique em **Review changes → Approve**. Se houver problemas, escolha **Request changes** e explique de forma objetiva.
5. Responda em até **24 horas**.
