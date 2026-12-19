import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/require-admin";
import { serializeDoc } from "@/lib/serialize";
import { getLinkPreview } from "@/lib/link-preview";
import { Category } from "@/models/Category";
import { Item } from "@/models/Item";

const createSchema = z.object({
  categoryId: z.string().min(1, "Categoria obrigatória"),
  title: z.string().trim().min(2, "Título muito curto"),
  url: z.string().trim().url("URL inválida"),
  price: z.coerce.number().positive().optional(),
  notes: z.string().trim().optional(),
});

export async function GET(request: Request) {
  const auth = await requireAdmin();
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const categoryId = new URL(request.url).searchParams.get("categoryId");
  if (!categoryId || !Types.ObjectId.isValid(categoryId)) {
    return NextResponse.json({ error: "Categoria inválida" }, { status: 400 });
  }

  await connectDB();
  const items = await Item.find({ categoryId })
    .sort({ purchased: 1, createdAt: -1 })
    .lean();

  return NextResponse.json({ data: serializeDoc(items) });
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
    const category = await Category.findById(parsed.data.categoryId);
    if (!category) return NextResponse.json({ error: "Categoria não encontrada" }, { status: 404 });

    const preview = await getLinkPreview(parsed.data.url);
    const item = await Item.create({
      categoryId: new Types.ObjectId(parsed.data.categoryId),
      title: parsed.data.title,
      url: parsed.data.url,
      imageUrl: preview.imageUrl,
      price: parsed.data.price,
      notes: parsed.data.notes,
      createdBy: new Types.ObjectId(auth.session!.user.id),
    });

    return NextResponse.json({ data: serializeDoc(item) }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}
