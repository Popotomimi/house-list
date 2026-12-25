import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/require-admin";
import { serializeDoc } from "@/lib/serialize";
import { Item } from "@/models/Item";

type Context = { params: Promise<{ id: string }> };

const schema = z.object({ vote: z.enum(["like", "dislike"]).nullable() });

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
    const userId = new Types.ObjectId(auth.session!.user.id);
    const withoutUser = (field: "likes" | "dislikes") => ({
      $filter: {
        input: { $ifNull: [`$${field}`, []] },
        as: "voter",
        cond: { $ne: ["$$voter", userId] },
      },
    });
    const withUser = (field: "likes" | "dislikes") => ({
      $setUnion: [withoutUser(field), [userId]],
    });
    const votes = {
      likes:
        parsed.data.vote === "like" ? withUser("likes") : withoutUser("likes"),
      dislikes:
        parsed.data.vote === "dislike" ? withUser("dislikes") : withoutUser("dislikes"),
    };

    const item = await Item.findByIdAndUpdate(id, [{ $set: votes }], {
      returnDocument: "after",
      updatePipeline: true,
    });
    if (!item) return NextResponse.json({ error: "Item não encontrado" }, { status: 404 });

    return NextResponse.json({ data: serializeDoc(item) });
  } catch {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}
