# NB Termometria

Site institucional da **NB Termometria / Nied e Cia**, desenvolvido como projeto da disciplina de **Desenvolvimento de Aplicações I**.

> **Aviso:** este não é o site oficial da empresa. O nome e a marca são usados com autorização da empresa, formalizada em contrato. O site oficial está em [nbtermometria.com.br](https://nbtermometria.com.br/).

## Site no ar

**https://nb-termometria.pages.dev/**

## Páginas

Home, Sobre, Produtos (listagem e uma página por produto), FAQ, Contato, Orçamento, Agendamento e 404.

## Tecnologias

- **Astro**: gera o site como HTML estático (layout, header, footer e páginas em componentes).
- **TypeScript**: dados e frontmatter das páginas e também os scripts do navegador (`src/scripts`), verificados com `astro check`.
- **CSS** organizado em camadas (`@layer`), sem frameworks, bibliotecas ou CDNs em tempo de execução.

## Como rodar

Requer Node 24 ou superior e pnpm. A versão do pnpm vem do campo `packageManager` do `package.json`.

```bash
pnpm install
pnpm build
pnpm serve
```

Outros comandos úteis:

```bash
pnpm check
pnpm lint
pnpm format
pnpm format:check
pnpm test
pnpm test:coverage
pnpm test:e2e
pnpm lhci
```

O `pnpm lint` valida o HTML gerado, então rode `pnpm build` antes.

## Qualidade e automação

- **Hooks do Git (Husky):** no commit, o `lint-staged` formata e analisa só os arquivos alterados e o `commitlint` confere a mensagem. No push, rodam `pnpm lint`, `pnpm format:check` e `pnpm test:coverage`.
- **GitHub Actions:** `ci`, `pr-title`, `e2e` (Playwright com axe, em desktop e celular), `lighthouse` e a segurança (CodeQL, `gitleaks`, `audit`). Os checks `ci`, `pr-title`, `e2e` e `lighthouse` são obrigatórios na `main`.
- **Acessibilidade:** WCAG 2.2 AA, validada com axe nos testes e2e, com `<dialog>` nativo e respeito a `prefers-reduced-motion`.
- **Dependências:** o Dependabot abre PRs semanais agrupados (minor e patch).

## Hospedagem e publicação

O site é hospedado no **Cloudflare Pages**, conectado a este repositório:

- O build roda `pnpm build` e publica a pasta `dist/`.
- Cada alteração que entra na `main` é publicada automaticamente.
- Cada Pull Request gera um **link de prévia** do site para teste antes do merge.

As versões e o `CHANGELOG.md` são gerados pelo release-please a partir dos títulos dos PRs (veja o [CONTRIBUTING.md](CONTRIBUTING.md)).

## Estrutura do repositório

```text
.
├── .github/                       # Workflows, Dependabot, modelos de PR e de issues
├── .husky/                        # Hooks do Git (pre-commit, commit-msg, pre-push)
├── e2e/                           # Testes e2e e de acessibilidade (Playwright, em TypeScript)
├── public/                        # Arquivos servidos como estão: css/, img/, _headers, robots.txt...
├── src/
│   ├── components/                # Header, Footer e demais componentes Astro
│   ├── data/                      # Navegação e produtos
│   ├── layouts/                   # Layout base das páginas
│   ├── pages/                     # Páginas do site (uma rota por arquivo)
│   └── scripts/                   # Scripts do navegador: booking, quote, contact, components, utils...
├── tests/                         # Testes unitários (Vitest)
├── astro.config.mjs               # Configuração do Astro
├── CONTRIBUTING.md                # Fluxo de trabalho da equipe
└── README.md                      # Este arquivo
```

Na raiz também ficam as configurações das ferramentas: `eslint.config.js`, `stylelint.config.js`, `knip.json`, `vitest.config.js`, `playwright.config.js`, `lighthouserc.json`, `commitlint.config.js`, `lint-staged.config.js` e `release-please-config.json`.

## Contexto acadêmico

|                 |                                 |
| --------------- | ------------------------------- |
| **Instituição** | Unesc                           |
| **Curso**       | Ciência da Computação           |
| **Disciplina**  | Desenvolvimento de Aplicações I |
