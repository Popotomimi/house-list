import { getServerSession } from "next-auth";
import { redirect, notFound } from "next/navigation";
import { Types } from "mongoose";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { AppHeader } from "@/components/AppHeader";
import { ItemManager, type ItemCardData } from "@/components/ItemManager";
import { Category } from "@/models/Category";
import { Item } from "@/models/Item";

type Props = { params: Promise<{ id: string }> };

export default async function CategoryPage({ params }: Props) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const { id } = await params;
  if (!Types.ObjectId.isValid(id)) notFound();

  await connectDB();
  const category = await Category.findById(id).lean();
  if (!category) notFound();

  const docs = await Item.find({ categoryId: id }).sort({ purchased: 1, createdAt: -1 }).lean();
  const items: ItemCardData[] = docs.map((item) => ({
    id: String(item._id),
    title: item.title,
    url: item.url,
    imageUrl: item.imageUrl ?? undefined,
    price: item.price ?? undefined,
    notes: item.notes ?? undefined,
    purchased: item.purchased,
    likeCount: item.likes?.length ?? 0,
    dislikeCount: item.dislikes?.length ?? 0,
    myVote: item.likes?.some((voterId) => String(voterId) === session.user.id)
      ? "like"
      : item.dislikes?.some((voterId) => String(voterId) === session.user.id)
        ? "dislike"
        : null,
  }));

  return (
    <main className="min-h-screen bg-background">
      <AppHeader userName={session.user.name} active="categoria" categoryName={category.name} categoryId={id} />
      <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">{category.name}</h1>
            <p className="mt-1 text-sm text-muted">
              {items.filter((item) => item.purchased).length} comprado(s) de {items.length} item(ns)
            </p>
          </div>
          <ItemManager categoryId={id} items={items} />
        </div>
      </div>
    </main>
  );
}
