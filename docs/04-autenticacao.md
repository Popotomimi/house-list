# Passo 4 - Autenticação e autorização

## 1. NextAuth (Credentials + JWT)
Criar `src/lib/auth.ts` com `authOptions`:
- `providers`: `CredentialsProvider` (email, password).
- `authorize`: buscar usuário no Mongo, comparar senha com `bcrypt.compare`.
- `session.strategy`: `"jwt"`.
- `callbacks.jwt`: incluir `id`, `role`, `name`, `email` no token.
- `callbacks.session`: expor `session.user.id/role`.
- `pages.signIn`: `/login`.
- `secret`: `process.env.NEXTAUTH_SECRET`.

Criar rota: `src/app/api/auth/[...nextauth]/route.ts` exportando handler GET/POST.

## 2. Tipagem da sessão
`src/types/next-auth.d.ts` para estender `Session`/`JWT` com `id` e `role`.

## 3. Proteção de rotas (proxy)
`src/proxy.ts` (substitui o antigo `middleware.ts` nesta versão do Next.js):
- proteger `/(app)` (home, categorias, usuarios) e `/api` sensíveis.
- permitir `/login` e assets públicos.
- usar `withAuth` do `next-auth/middleware` ou checagem manual.
- regra extra: `/usuarios` apenas `role === "admin"`.

Matcher exemplo:
```ts
export const config = { matcher: ["/((?!api/auth|login|_next|favicon.ico).*)"] };
```

## 4. Helpers de autorização no servidor
`src/lib/require-admin.ts`:
- `getServerSession(authOptions)`.
- lançar/retornar 401 se não logado, 403 se não admin.

Usar em Route Handlers e Server Actions.

## 5. Login (UI)
Página `src/app/(auth)/login/page.tsx`:
- form email/senha.
- `signIn("credentials", { redirect: true, callbackUrl: "/" })`.
- exibir erro de credenciais.
- layout centralizado, dark, responsivo.

## 6. Cadastro de pessoas (somente admin)
Página `src/app/(app)/usuarios/page.tsx`:
- listar usuários.
- form criar usuário (nome, email, senha).
- API valida sessão admin; gera hash com bcrypt.
- (opcional) remover usuário, exceto o próprio.

## 7. Logout
Botão chamando `signOut({ callbackUrl: "/login" })`.

## 8. Verificação
- Sem sessão -> redireciona para `/login`.
- Credencial inválida -> erro.
- Usuário comum (se existir no futuro) não acessa `/usuarios` (hoje só admin).
- Sessão contém `role=admin`.
