# Passo 0 - Visão geral e decisões

## Objetivo
Criar uma lista compartilhada do que falta para a casa, organizada por categorias, com links de produtos, imagem automática do link e controle de comprado.

## Escopo funcional (MVP)
- Login (email/senha).
- Home com lista de categorias (ex.: Geladeira, Micro-ondas, Máquina de lavar).
- Página da categoria com itens/links cadastrados (vários links por categoria).
- CRUD de categoria e de item (admin).
- Marcar/desmarcar item como comprado.
- Ao salvar item com link, buscar e exibir imagem (Open Graph `og:image`; fallback para favicon/placeholder).
- Página para cadastrar mais pessoas (somente admin).
- Tema dark, layout responsivo (desktop/mobile).
- Ícones com `react-icons`.

## Papéis
- `admin`: único nível. Pode gerenciar categorias, itens e usuários.
- Usuários iniciais: você e sua noiva (seed inicial).

## Decisões técnicas
- **Auth**: NextAuth Credentials + JWT (`session.strategy = "jwt"`). Atende uso de NextAuth + JWT.
- **Senha**: `bcryptjs` no cadastro/seed.
- **Banco**: MongoDB Atlas (`DATABASE_URL` do `.env`) com Mongoose.
- **Imagem do link**: Route Handler `POST/GET /api/link-preview` que faz fetch da URL e extrai `og:image`/`twitter:image`; salva `imageUrl` no item.
- **Proteção**: `proxy.ts` (Novo Next.js) para rotas privadas + checagem de sessão/role no servidor.

## Estrutura sugerida
```txt
src/
  app/
    (auth)/login/page.tsx
    (app)/page.tsx                 # home categorias
    (app)/categorias/[id]/page.tsx  # itens da categoria
    (app)/usuarios/page.tsx         # cadastro/lista usuários (admin)
    api/auth/[...nextauth]/route.ts
    api/link-preview/route.ts
  components/
  lib/
    db.ts
    auth.ts
    link-preview.ts
  models/
    User.ts
    Category.ts
    Item.ts
  types/
```

## Critérios de aceite
- Usuário não autenticado é redirecionado para `/login`.
- Admin consegue criar categoria, adicionar vários itens/links e marcar comprado.
- Link válido exibe imagem do produto (ou fallback).
- Funciona bem no mobile e desktop, tema dark.
- Build passa sem erros.
