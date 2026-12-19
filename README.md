# House List

Lista compartilhada do que falta para a casa, com categorias, links de produtos, imagem automática, marcação de comprado e acesso somente para admins.

## Stack

- Next.js 16 (App Router, React + Node)
- NextAuth.js com sessão JWT
- bcryptjs para senhas
- MongoDB Atlas via Mongoose (`DATABASE_URL`)
- Tailwind CSS (tema dark)
- react-icons
- zod para validação

## Rodando localmente

```bash
npm install
cp .env.example .env
# preencha DATABASE_URL, NEXTAUTH_URL e NEXTAUTH_SECRET
npm run dev
```

Abra http://localhost:3000. No primeiro acesso, se o banco estiver vazio, a tela de login cria a primeira conta admin. Depois use `/usuarios` para cadastrar a outra pessoa.

## Scripts

```bash
npm run dev
npm run build
npm start
npm run lint
```

## Documentação

Os passos completos de implementação estão em [`docs/`](./docs/README.md).

## Deploy

Configure no provedor as variáveis `DATABASE_URL`, `NEXTAUTH_URL` e `NEXTAUTH_SECRET`, e libere o acesso do provedor no MongoDB Atlas. Detalhes em `docs/07-qualidade-deploy.md`.
