import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/require-admin";
import { serializeDoc } from "@/lib/serialize";
import { getLinkPreview } from "@/lib/link-preview";
import { Item } from "@/models/Item";

type Context = { params: Promise<{ id: string }> };

const updateSchema = z.object({
  title: z.string().trim().min(2, "Título muito curto").optional(),
  url: z.string().trim().url("URL inválida").optional(),
  price: z.coerce.number().positive().optional().nullable(),
  notes: z.string().trim().optional().nullable(),
});

function validId(id: string) {
  return Types.ObjectId.isValid(id);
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
    const item = await Item.findById(id);
    if (!item) return NextResponse.json({ error: "Item não encontrado" }, { status: 404 });

    if (parsed.data.title !== undefined) item.title = parsed.data.title;
    if (parsed.data.price !== undefined) item.price = parsed.data.price ?? undefined;
    if (parsed.data.notes !== undefined) item.notes = parsed.data.notes ?? undefined;
    if (parsed.data.url !== undefined && parsed.data.url !== item.url) {
      item.url = parsed.data.url;
      const preview = await getLinkPreview(parsed.data.url);
      item.imageUrl = preview.imageUrl ?? undefined;
    }

    await item.save();
    return NextResponse.json({ data: serializeDoc(item) });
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
    const item = await Item.findByIdAndDelete(id);
    if (!item) return NextResponse.json({ error: "Item não encontrado" }, { status: 404 });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}
