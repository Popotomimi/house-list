"use client";

import { signOut } from "next-auth/react";
import { MdLogout } from "react-icons/md";

export function LogoutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/login" })}
      className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-foreground transition hover:bg-surface-hover"
    >
      <MdLogout className="text-lg" />
      Sair
    </button>
  );
}
