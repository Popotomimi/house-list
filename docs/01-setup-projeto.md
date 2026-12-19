# Passo 1 - Setup do projeto

## 1. Criar o esqueleto (Next.js)
No diretório do projeto:

```bash
npx create-next-app@latest . --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm
```

Opções esperadas:
- TypeScript: sim
- Tailwind: sim
- App Router: sim
- `src/`: sim

## 2. Instalar dependências
```bash
npm install next-auth mongoose bcryptjs react-icons zod
npm install -D @types/bcryptjs
```

> `zod` para validação de payloads (API/forms).

## 3. Scripts úteis (package.json)
Garantir scripts padrão:
- `dev`: `next dev`
- `build`: `next build`
- `start`: `next start`
- `lint`: `next lint`

## 4. Estrutura inicial de pastas
Criar:
```bash
mkdir -p src/lib src/models src/components src/types
```
(Windows PowerShell: usar `New-Item -ItemType Directory -Force ...`)

## 5. Limpeza do boilerplate
- Remover conteúdo demo da home.
- Ajustar `globals.css` para tema dark base.
- Definir `metadata` em `layout.tsx` (título: "House List").

## 6. Verificação
```bash
npm run dev
```
Abrir `http://localhost:3000` e confirmar app rodando.
