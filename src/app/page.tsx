import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { AppHeader } from "@/components/AppHeader";
import { CategoryManager, type CategoryCardData } from "@/components/CategoryManager";
import { Category } from "@/models/Category";

export default async function Home() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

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

  const cards: CategoryCardData[] = categories.map((category) => ({
    id: String(category._id),
    name: category.name,
    slug: category.slug,
    icon: category.icon,
    totalItems: category.totalItems,
    pendingItems: category.pendingItems,
  }));

  return (
    <main className="min-h-screen bg-background">
      <AppHeader userName={session.user.name} />
      <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">Categorias</h1>
            <p className="mt-1 text-sm text-muted">O que ainda falta para a nossa casa.</p>
          </div>
          <CategoryManager categories={cards} />
        </div>
      </div>
    </main>
  );
}
