import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/require-admin";
import { serializeDoc } from "@/lib/serialize";
import { slugify } from "@/lib/slug";
import { Category } from "@/models/Category";
import { Item } from "@/models/Item";

type Context = { params: Promise<{ id: string }> };

const updateSchema = z.object({
  name: z.string().trim().min(2, "Nome muito curto"),
  icon: z.string().trim().optional(),
});

function validId(id: string) {
  return Types.ObjectId.isValid(id);
}

export async function GET(_request: Request, { params }: Context) {
  const auth = await requireAdmin();
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { id } = await params;
  if (!validId(id)) return NextResponse.json({ error: "ID inválido" }, { status: 400 });

  await connectDB();
  const category = await Category.findById(id).lean();
  if (!category) return NextResponse.json({ error: "Categoria não encontrada" }, { status: 404 });

  return NextResponse.json({ data: serializeDoc(category) });
}

export async function PATCH(request: Request, { params }: Context) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const { id } = await params;
    if (!validId(id)) return NextResponse.json({ error: "ID inválido" }, { status: 400 });

    const body = await request.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Dados inválidos" },
        { status: 400 }
      );
    }

    await connectDB();
    const category = await Category.findById(id);
    if (!category) return NextResponse.json({ error: "Categoria não encontrada" }, { status: 404 });

    const baseSlug = slugify(parsed.data.name);
    const slugConflict = await Category.findOne({ slug: baseSlug, _id: { $ne: id } });
    category.name = parsed.data.name;
    category.slug = slugConflict ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;
    category.icon = parsed.data.icon;
    await category.save();

    return NextResponse.json({ data: serializeDoc(category) });
  } catch {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const { id } = await params;
    if (!validId(id)) return NextResponse.json({ error: "ID inválido" }, { status: 400 });

    await connectDB();
    const category = await Category.findByIdAndDelete(id);
    if (!category) return NextResponse.json({ error: "Categoria não encontrada" }, { status: 404 });

    await Item.deleteMany({ categoryId: id });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}
