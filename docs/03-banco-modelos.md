# Passo 3 - Banco de dados e modelos

## 1. Conexão com MongoDB (`src/lib/db.ts`)
- Usar padrão singleton para evitar múltiplas conexões no hot reload.
- Ler `process.env.DATABASE_URL`.
- Exportar `connectDB()`.

Exemplo de padrão:
```ts
import mongoose from "mongoose";
const uri = process.env.DATABASE_URL!;
let cached = (global as any).mongoose || { conn: null, promise: null };
export async function connectDB() {
  if (cached.conn) return cached.conn;
  if (!cached.promise) cached.promise = mongoose.connect(uri).then(m => m);
  cached.conn = await cached.promise;
  return cached.conn;
}
```

## 2. Model `User` (`src/models/User.ts`)
Campos:
- `name`: string, required
- `email`: string, required, unique, lowercase
- `passwordHash`: string, required (NUNCA salvar senha pura)
- `role`: `"admin"` (default `"admin"`)
- `createdAt/updatedAt`: timestamps

Índices: `email` único.

## 3. Model `Category` (`src/models/Category.ts`)
Campos:
- `name`: string, required (ex.: "Geladeira")
- `slug`: string, required, unique (gerado do nome)
- `icon`: string opcional (nome do ícone react-icons, ex.: `MdKitchen`)
- `createdBy`: ObjectId ref `User`
- timestamps

## 4. Model `Item` (`src/models/Item.ts`)
Campos:
- `categoryId`: ObjectId ref `Category`, required, index
- `title`: string, required (ex.: "Geladeira Brastemp 375L")
- `url`: string, required (link do produto)
- `imageUrl`: string opcional (extraída do link)
- `price`: number opcional
- `notes`: string opcional
- `purchased`: boolean, default `false`
- `purchasedAt`: Date opcional
- `likes`: array de ObjectId ref `User`, default `[]` (um voto por usuário)
- `dislikes`: array de ObjectId ref `User`, default `[]` (um voto por usuário)
- `createdBy`: ObjectId ref `User`
- timestamps

## 5. Regras
- Ao marcar comprado: `purchased=true`, `purchasedAt=now`.
- Ao desmarcar: `purchased=false`, `purchasedAt=null`.
- Não apagar usuário logado a si mesmo (regra de API).

## 6. Seed inicial (admin)
Criar script `src/scripts/seed-admin.ts` (ou rota protegida temporária) para criar você e sua noiva:
- ler dados de envs (`ADMIN1_EMAIL`, `ADMIN1_PASSWORD`, etc.) OU inserir manualmente via script local.
- hash com `bcryptjs` (`bcrypt.hash(password, 10)`).
- `upsert` por email.

Executar com `tsx`/`ts-node` ou um `node --loader` conforme setup.

## 7. Verificação
- Conexão abre sem erro.
- Collections criadas ao salvar primeiro doc.
- Senhas armazenadas como hash.
