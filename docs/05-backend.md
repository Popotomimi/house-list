# Passo 5 - Backend (APIs/regras de negócio)

> Implementar com Route Handlers (`src/app/api/.../route.ts`). Todas as rotas (exceto auth) exigem sessão; mutações exigem admin.

## 1. Convenções de API
- Validar entrada com `zod`.
- Respostas JSON `{ data }` ou `{ error }`.
- Status: 200/201/400/401/403/404/500.
- Sempre `await connectDB()` antes de acessar modelos.

## 2. Categorias
### `GET /api/categories`
- Lista categorias (ordenadas por nome) com contagem de itens/pendentes (aggregate).

### `POST /api/categories` (admin)
Body: `{ name, icon? }`
- Gera `slug` (kebab-case) único.
- Cria categoria.

### `PATCH /api/categories/:id` (admin)
- Atualiza nome/ícone/slug.

### `DELETE /api/categories/:id` (admin)
- Remove categoria e seus itens (ou bloqueia se houver itens; decidir: **remover em cascata** para simplicidade).

## 3. Itens
### `GET /api/categories/:id/items`
- Lista itens da categoria.
- Ordenação: não comprados primeiro, depois `createdAt desc`.

### `POST /api/items` (admin)
Body: `{ categoryId, title, url, price?, notes? }`
- Valida URL.
- Busca metadados do link (ver passo 4 abaixo) para preencher `imageUrl`.
- Cria item.

### `PATCH /api/items/:id` (admin)
- Atualiza campos; se URL mudou, reprocessa `imageUrl`.

### `PATCH /api/items/:id/purchased` (admin)
Body: `{ purchased: boolean }`
- Atualiza `purchased` e `purchasedAt`.

### `PATCH /api/items/:id/vote` (admin)
Body: `{ vote: "like" | "dislike" | null }`
- Atualiza `likes` e `dislikes` em uma única operação atômica com pipeline (`$filter` + `$setUnion`): remove o usuário de ambas as arrays e adiciona na array escolhida; `null` apenas remove o voto.
- Garante no máximo um voto por usuário por item.

### `DELETE /api/items/:id` (admin)
- Remove item.

## 4. Preview de link (imagem automática)
`GET /api/link-preview?url=...` (admin/autenticado)
- Faz `fetch` da URL (timeout, user-agent).
- Extrai `og:image`, `twitter:image`, ou `<link rel="image_src">`.
- Resolve URL relativa -> absoluta.
- Fallback: favicon do domínio.
- Retorna `{ imageUrl, title? }`.

`src/lib/link-preview.ts`:
- Tenta `fetch` direto da URL e extrai `og:image`/`twitter:image`.
- Se o site bloquear (403, ex.: Magalu), tenta automaticamente o proxy do Google Translate (`host.translate.goog`), que devolve o HTML com os metadados.
- Converte a imagem encontrada em URL local `/api/image?url=...` antes de salvar no item.

### `GET /api/image?url=...` (admin)
- Busca a imagem no servidor com headers de navegador.
- Valida protocolo, tipo (`image/*`) e tamanho máximo (8 MB).
- Retorna a imagem com cache; evita bloqueio de hotlink do navegador (comum em `a-static.mlcdn.com.br`).

### `POST /api/items/:id/refresh-image` (admin)
- Refaz a busca de imagem de um item já cadastrado.
- Botão "Buscar imagem" na UI (individual e em lote) usa esta rota.

## 5. Usuários (admin)
### `GET /api/users` (admin)
- Lista usuários (sem `passwordHash`).

### `POST /api/users` (admin)
Body: `{ name, email, password }`
- Valida força mínima.
- Hash com `bcryptjs`.
- Cria com `role: "admin"`.

### `DELETE /api/users/:id` (admin)
- Bloqueia auto-exclusão.

## 6. Segurança
- Nunca retornar `passwordHash`.
- Validar ObjectId antes de consultar.
- Rate limit básico não é obrigatório no MVP, mas validar inputs.
- Não logar segredos/URLs sensíveis.

## 7. Verificação manual (Thunder/Insomnia/curl)
- Criar categoria -> 201.
- Criar item com link de produto -> retorna com `imageUrl`.
- Marcar comprado -> `purchased=true`.
- Listar usuários sem campo de senha.
