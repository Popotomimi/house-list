# Passo 7 - Qualidade, testes e deploy

## 1. Qualidade de código
- Rodar lint:
```bash
npm run lint
```
- Garantir build:
```bash
npm run build
```
- Corrigir erros de tipo/lint antes de concluir.

## 2. Checklist funcional (manual)
- [x] Login com credenciais válidas/ inválidas.
- [x] Usuário autenticado é redirecionado de `/login` para `/`.
- [x] Redirecionamento de rota privada para `/login`.
- [x] Criar/editar/excluir categoria.
- [x] Adicionar múltiplos itens na mesma categoria.
- [x] Link gera imagem (Magalu usa fallback via translate.goog + proxy local).
- [x] Botão "Buscar imagem" para itens já cadastrados.
- [x] Marcar/desmarcar comprado persiste após refresh.
- [x] Cadastrar novo usuário admin e logar com ele.
- [x] Logout funciona.
- [x] Responsivo (mobile/desktop).
- [x] Tema dark consistente.
- [x] Ícones `react-icons` por categoria.

## 3. Testes (recomendado)
MVP pode ser validado manualmente; se evoluir:
- **Unit**: `getLinkPreview`, validações zod, helpers.
- **Integração API**: rotas de categorias/itens com DB de teste.
- **E2E (Playwright)**: fluxo login -> criar categoria -> adicionar item -> marcar comprado.

## 4. Segurança
- `.env` fora do git; usar `.env.example`.
- `NEXTAUTH_SECRET` forte em produção.
- Hash de senha com bcrypt (nunca texto puro).
- Checagem de admin no servidor (não confiar só no front).
- Validar/sanitizar URLs e inputs.

## 5. Deploy (Vercel + MongoDB Atlas)
1. Subir repositório para GitHub (sem `.env`).
2. Criar projeto na Vercel e importar repo.
3. Configurar envs na Vercel:
   - `DATABASE_URL`
   - `NEXTAUTH_URL` (URL pública, ex.: `https://seuapp.vercel.app`)
   - `NEXTAUTH_SECRET`
4. No Atlas, liberar acesso de rede (IP da Vercel / 0.0.0.0/0 conforme necessidade) e usuário do DB.
5. Deploy e testar fluxo completo em produção.

## 6. Pós-MVP (melhorias)
- Ordenação por prioridade/preço.
- Filtro (comprado/pendente) e busca.
- Compartilhamento por "casa" (multi-tenant) se precisar no futuro.
- PWA para uso no celular.
- Auditoria (quem marcou comprado).
