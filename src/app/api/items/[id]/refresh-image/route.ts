import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { getLinkPreview } from "@/lib/link-preview";
import { requireAdmin } from "@/lib/require-admin";
import { serializeDoc } from "@/lib/serialize";
import { Item } from "@/models/Item";

type Context = { params: Promise<{ id: string }> };

export async function POST(_request: Request, { params }: Context) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "ID inválido" }, { status: 400 });
    }

    await connectDB();
    const item = await Item.findById(id);
    if (!item) return NextResponse.json({ error: "Item não encontrado" }, { status: 404 });

    const preview = await getLinkPreview(item.url);
    if (!preview.imageUrl) {
      return NextResponse.json({ error: "Não foi possível encontrar imagem" }, { status: 404 });
    }

    item.imageUrl = preview.imageUrl;
    await item.save();
    return NextResponse.json({ data: serializeDoc(item) });
  } catch {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}
