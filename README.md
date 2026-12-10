# NB Termometria

Site institucional da **NB Termometria / Nied e Cia**, desenvolvido como projeto da disciplina de **Desenvolvimento de Aplicações I**.

> **Aviso:** este é um projeto acadêmico, feito por estudantes com autorização da empresa. **Não é o site oficial.** O site oficial da empresa está em [nbtermometria.com.br](https://nbtermometria.com.br/).

## Site no ar

**https://nb-termometria.pages.dev/**

## Tecnologias

- **Astro**: gera o site como HTML estático (layout, header, footer e páginas em componentes).
- **TypeScript**: dados e frontmatter das páginas, verificados com `astro check`.
- **HTML, CSS e JavaScript** no navegador, sem frameworks, bibliotecas ou CDNs em tempo de execução.

Qualidade e testes: Prettier, ESLint, Stylelint, html-validate, knip, Vitest, Playwright (com axe) e Lighthouse CI, executados no GitHub Actions.

## Como rodar

Requer Node 26 e pnpm (versões fixadas em `.nvmrc` e `package.json`).

```bash
pnpm install
pnpm build        # gera o site em dist/
pnpm serve        # serve o dist/ em http://localhost:4173
```

Outros comandos úteis:

```bash
pnpm check        # tipos e componentes Astro
pnpm lint         # ESLint, Stylelint, html-validate (lê o dist/) e knip
pnpm test         # testes unitários (Vitest)
pnpm test:e2e     # testes e2e e de acessibilidade (Playwright)
pnpm format       # formata o código com o Prettier
```

## Hospedagem e publicação

O site é hospedado no **Cloudflare Pages**, conectado a este repositório:

- O build roda `pnpm build` e publica a pasta `dist/`.
- Cada alteração que entra na `main` é publicada automaticamente.
- Cada Pull Request gera um **link de prévia** do site para teste antes do merge.

## Estrutura do repositório

```text
.
├── .github/                       # Workflows, modelos de PR e de issues
├── e2e/                           # Testes e2e e de acessibilidade (Playwright)
├── public/                        # Arquivos servidos como estão: css/, js/, img/, _headers, robots.txt...
├── src/
│   ├── components/                # Header e Footer
│   ├── data/                      # Navegação e produtos
│   ├── layouts/                   # Layout base das páginas
│   └── pages/                     # Páginas do site (uma rota por arquivo)
├── tests/                         # Testes unitários (Vitest)
├── astro.config.mjs               # Configuração do Astro
├── CONTRIBUTING.md                # Fluxo de trabalho da equipe
└── README.md                      # Este arquivo
```

## Contexto acadêmico

|                 |                                 |
| --------------- | ------------------------------- |
| **Instituição** | Unesc                           |
| **Curso**       | Ciência da Computação           |
| **Disciplina**  | Desenvolvimento de Aplicações I |
