import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { AppHeader } from "@/components/AppHeader";
import { UserManager, type UserCardData } from "@/components/UserManager";
import { User } from "@/models/User";

export default async function UsuariosPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");
  if (session.user.role !== "admin") redirect("/");

  await connectDB();
  const docs = await User.find().sort({ name: 1 }).select("-passwordHash").lean();
  const users: UserCardData[] = docs.map((user) => ({
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
  }));

  return (
    <main className="min-h-screen bg-background">
      <AppHeader userName={session.user.name} active="usuarios" />
      <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">Pessoas com acesso</h1>
            <p className="mt-1 text-sm text-muted">Todos com nível admin.</p>
          </div>
          <UserManager users={users} currentUserId={session.user.id} />
        </div>
      </div>
    </main>
  );
}
