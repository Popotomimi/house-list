# Passo 2 - Ambiente e configurações base

## 1. Variáveis de ambiente
O projeto já possui `.env` com `DATABASE_URL`.

Adicionar (sem expor valores no git):
```env
DATABASE_URL="mongodb+srv://..."   # já existe
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="uma-chave-segura-aleatoria"
```

Criar `.env.example` (sem segredos reais):
```env
DATABASE_URL=
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=
```

## 2. Git ignore
Garantir que `.env` e `.env*.local` estejam ignorados (create-next-app já cobre, mas conferir).

## 3. Tailwind / tema dark
Em `src/app/globals.css`:
- Definir fundo escuro e texto claro (ex.: `bg-zinc-950 text-zinc-100`).
- Ajustar fontes e resets básicos.

Em `tailwind.config` (se necessário): manter padrão; usar classes utilitárias dark por padrão.

## 4. Configuração de imagens remotas (opcional, mas recomendado)
Em `next.config.ts/js`, permitir domínios dinâmicos de imagens de produtos é difícil; opções:
- **MVP simples**: usar `<img>` para `imageUrl` externo (sem config).
- **Otimizado**: usar `next/image` com `remotePatterns` amplos ou proxy próprio.
Recomendação: MVP com `<img>` + lazy loading; evoluir para proxy depois.

## 5. Tipos compartilhados
Criar `src/types/index.ts`:
- `Role = "admin"`
- tipos de sessão/DTOs básicos.

## 6. Helpers base
- `src/lib/env.ts` (opcional): leitura/validação de envs.
- `src/lib/utils.ts`: `cn`, formatação.

## 7. Verificação
- `npm run dev` sobe sem erro de env.
- Variáveis carregadas corretamente (testar log seguro no server, sem imprimir segredo).
