import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/require-admin";
import { serializeDoc } from "@/lib/serialize";
import { User } from "@/models/User";

const createSchema = z.object({
  name: z.string().trim().min(2, "Nome muito curto"),
  email: z.string().trim().email("Email inválido").toLowerCase(),
  password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres"),
});

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  await connectDB();
  const users = await User.find().sort({ name: 1 }).select("-passwordHash").lean();
  return NextResponse.json({ data: serializeDoc(users) });
}

export async function POST(request: Request) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const body = await request.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Dados inválidos" },
        { status: 400 }
      );
    }

    await connectDB();
    const exists = await User.findOne({ email: parsed.data.email });
    if (exists) return NextResponse.json({ error: "Email já cadastrado" }, { status: 409 });

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const user = await User.create({
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash,
      role: "admin",
    });

    return NextResponse.json(
      {
        data: {
          id: String(user._id),
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}
