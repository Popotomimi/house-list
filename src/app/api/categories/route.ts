import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/require-admin";
import { serializeDoc } from "@/lib/serialize";
import { slugify } from "@/lib/slug";
import { Category } from "@/models/Category";

const createSchema = z.object({
  name: z.string().trim().min(2, "Nome muito curto"),
  icon: z.string().trim().optional(),
});

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  await connectDB();
  const categories = await Category.aggregate([
    {
      $lookup: {
        from: "items",
        localField: "_id",
        foreignField: "categoryId",
        as: "items",
      },
    },
    {
      $project: {
        name: 1,
        slug: 1,
        icon: 1,
        createdAt: 1,
        totalItems: { $size: "$items" },
        pendingItems: {
          $size: {
            $filter: { input: "$items", as: "item", cond: { $eq: ["$$item.purchased", false] } },
          },
        },
      },
    },
    { $sort: { name: 1 } },
  ]);

  return NextResponse.json({ data: serializeDoc(categories) });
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
    const baseSlug = slugify(parsed.data.name);
    if (!baseSlug) {
      return NextResponse.json({ error: "Nome inválido" }, { status: 400 });
    }

    const existing = await Category.countDocuments({ slug: baseSlug });
    const slug = existing > 0 ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;
    const category = await Category.create({
      name: parsed.data.name,
      slug,
      icon: parsed.data.icon,
      createdBy: new Types.ObjectId(auth.session!.user.id),
    });

    return NextResponse.json({ data: serializeDoc(category) }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}
