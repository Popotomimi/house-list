import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function getAuthSession() {
  return getServerSession(authOptions);
}

export async function requireAdmin() {
  const session = await getAuthSession();
  if (!session?.user) {
    return { error: "Não autenticado", status: 401 as const, session: null };
  }
  if (session.user.role !== "admin") {
    return { error: "Sem permissão", status: 403 as const, session: null };
  }
  return { error: null, status: 200 as const, session };
}
