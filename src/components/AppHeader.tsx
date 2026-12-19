import Link from "next/link";
import { MdCategory, MdHome, MdPersonAdd } from "react-icons/md";
import { LogoutButton } from "@/components/LogoutButton";

type Props = {
  userName?: string | null;
  active?: "home" | "usuarios" | "categoria";
  categoryName?: string;
  categoryId?: string;
};

export function AppHeader({ userName, active = "home", categoryName, categoryId }: Props) {
  return (
    <header className="border-b border-border bg-surface/60">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary"
          >
            <MdCategory className="text-xl" />
          </Link>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">House List</p>
            {active === "home" ? (
              <p className="truncate text-sm text-muted">Olá, {userName?.split(" ")[0] || "admin"}</p>
            ) : (
              <p className="truncate text-sm text-muted">
                {active === "usuarios" ? "Usuários" : categoryName}
              </p>
            )}
          </div>
          {active === "categoria" && categoryId && (
            <Link
              href="/"
              className="ml-2 hidden items-center gap-1 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs text-muted transition hover:bg-surface-hover hover:text-foreground sm:inline-flex"
            >
              <MdHome />
              Início
            </Link>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/usuarios"
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition ${
              active === "usuarios"
                ? "border-primary/40 bg-primary/10 text-primary"
                : "border-border bg-surface text-foreground hover:bg-surface-hover"
            }`}
          >
            <MdPersonAdd className="text-lg" />
            <span className="hidden sm:inline">Usuários</span>
          </Link>
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
