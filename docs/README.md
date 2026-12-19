# House List - Documentação de Implementação

Aplicação web (Next.js full-stack) para lista de itens da casa, com categorias, links de produtos, marcação de comprado e acesso restrito (admin).

## Stack
- **Next.js (App Router)**: frontend (React) + backend (Route Handlers/Server Actions)
- **NextAuth.js (Auth.js)**: autenticação com `Credentials` + sessão JWT
- **bcryptjs**: hash de senha
- **MongoDB Atlas + Mongoose**: banco via `DATABASE_URL` (já existente em `.env`)
- **Tailwind CSS**: estilização responsiva (tema dark)
- **react-icons**: ícones

## Passos
- [Passo 0 - Visão geral e decisões](./00-visao-geral.md)
- [Passo 1 - Setup do projeto](./01-setup-projeto.md)
- [Passo 2 - Ambiente e configurações base](./02-ambiente-config.md)
- [Passo 3 - Banco de dados e modelos](./03-banco-modelos.md)
- [Passo 4 - Autenticação e autorização](./04-autenticacao.md)
- [Passo 5 - Backend (APIs/regras de negócio)](./05-backend.md)
- [Passo 6 - Frontend (páginas e UI)](./06-frontend.md)
- [Passo 7 - Qualidade, testes e deploy](./07-qualidade-deploy.md)

## Convenções
- Usar App Router (`src/app`).
- Código em TypeScript.
- Apenas usuários autenticados acessam o app; cadastro de novos usuários restrito a admin.
- Nível de acesso único: `admin` (você e sua noiva).
- Não commitar segredos (`.env`).
