# Passo 6 - Frontend (páginas e UI)

## 1. Layout base (dark, responsivo)
`src/app/(app)/layout.tsx`:
- Verifica sessão no servidor (`getServerSession`); redireciona se ausente.
- Header com nome do app, usuário logado, botão sair.
- Nav: Home, Usuários (admin).
- Container responsivo (`max-w-5xl mx-auto px-4`).

`src/app/globals.css`:
- `body { @apply bg-zinc-950 text-zinc-100; }`
- estilo base de inputs/buttons/cards no tema dark.

## 2. Componentes
- `components/ui/Button.tsx`, `Input.tsx`, `Card.tsx`, `Modal.tsx` (simples, Tailwind).
- `components/CategoryCard.tsx`: nome, ícone, contagem pendentes/total.
- `components/ItemCard.tsx`: imagem, título, link, preço, badge comprado, botão marcar.
- `components/ItemForm.tsx`: formulário add/editar item (com URL).
- `components/CategoryForm.tsx`.
- `components/UserForm.tsx`.
- `components/EmptyState.tsx`.

Usar `react-icons` (ex.: `MdKitchen`, `MdLocalLaundryService`, `MdMicrowave`, `MdCheckCircle`, `MdAdd`, `MdLogout`, `MdPerson`).

## 3. Páginas
### `/login` (pública)
- Form de login, feedback de erro, loading.
- Redireciona para `/` se já autenticado.

### `/` (Home - categorias)
- Grid responsivo de categorias (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`).
- Botão "Nova categoria" (admin).
- Cada card leva para `/categorias/[id]`.

### `/categorias/[id]` (lista da categoria)
- Título da categoria + ações (editar/excluir).
- Botão "Adicionar item/link".
- Lista de itens (cards): imagem do produto, título, link externo, preço/notas.
- Botão/toggle "Marcar como comprado".
- Itens comprados aparecem com estilo esmaecido/badge "Comprado" (seção ou filtro).
- Suporta vários links/itens na mesma categoria.

### `/usuarios` (admin)
- Lista de pessoas com acesso.
- Form para cadastrar (nome, email, senha).
- Ação remover (exceto si próprio).

## 4. Comportamento de imagem do link
- No submit do item, backend extrai `imageUrl`.
- No card: mostrar `<img src={imageUrl} alt={title} loading="lazy" className="object-cover" />`.
- `imageUrl` salvo como proxy local (`/api/image?url=...`), então o navegador carrega a imagem sem bloqueio de hotlink.
- Se ficar sem imagem, usar o botão "Buscar imagem" (no card ou "Buscar imagens" no topo).
- Fallback visual: ícone `MdImage` quando não houver imagem.

## 5. UX/estado
- Estados de loading (skeleton/spinner) e erro.
- Confirmação antes de excluir.
- Feedback de sucesso (toast simples ou mensagem inline).
- Formulários controlados; desabilitar submit durante request.
- Atualizar lista após mutação (`router.refresh()` em Server Components ou revalidação/fetch client).

## 6. Responsividade
- Mobile-first.
- Header colapsa/ajusta em telas pequenas.
- Cards empilham no mobile; grid no desktop.
- Botões com área de toque adequada.

## 7. Acessibilidade básica
- Labels em inputs, `alt` em imagens, foco visível, contraste no dark.

## 8. Verificação
- Fluxo completo: login -> criar categoria -> adicionar 2 links -> marcar 1 comprado -> ver imagem.
- Testar em largura 360px e 1280px.
