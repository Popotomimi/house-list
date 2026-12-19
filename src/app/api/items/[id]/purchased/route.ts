import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/require-admin";
import { serializeDoc } from "@/lib/serialize";
import { Item } from "@/models/Item";

type Context = { params: Promise<{ id: string }> };

const schema = z.object({ purchased: z.boolean() });

export async function PATCH(request: Request, { params }: Context) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "ID inválido" }, { status: 400 });
    }

    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Dados inválidos" }, { status: 400 });
    }

    await connectDB();
    const item = await Item.findById(id);
    if (!item) return NextResponse.json({ error: "Item não encontrado" }, { status: 404 });

    item.purchased = parsed.data.purchased;
    item.purchasedAt = parsed.data.purchased ? new Date() : undefined;
    await item.save();

    return NextResponse.json({ data: serializeDoc(item) });
  } catch {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}
