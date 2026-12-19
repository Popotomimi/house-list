"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { MdAdd, MdClose, MdDelete, MdPerson } from "react-icons/md";

export type UserCardData = {
  id: string;
  name: string;
  email: string;
  role: string;
};

type Props = {
  users: UserCardData[];
  currentUserId: string;
};

export function UserManager({ users, currentUserId }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erro ao salvar");
        return;
      }
      setOpen(false);
      setName("");
      setEmail("");
      setPassword("");
      router.refresh();
    } catch {
      setError("Erro de conexão");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(user: UserCardData) {
    if (!window.confirm(`Remover acesso de "${user.name}"?`)) return;
    const res = await fetch(`/api/users/${user.id}`, { method: "DELETE" });
    if (res.ok) router.refresh();
    else {
      const data = await res.json();
      window.alert(data.error || "Erro ao remover");
    }
  }

  return (
    <>
      <button
        onClick={() => {
          setError("");
          setOpen(true);
        }}
        className="inline-flex items-center gap-2 rounded-lg bg-primary px-3.5 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-primary-hover"
      >
        <MdAdd className="text-lg" />
        Nova pessoa
      </button>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {users.map((user) => (
          <div key={user.id} className="flex items-center gap-3 rounded-xl border border-border bg-surface p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
              <MdPerson className="text-xl" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-foreground">{user.name}</p>
              <p className="truncate text-sm text-muted">{user.email}</p>
            </div>
            <span className="rounded-full bg-primary/15 px-2.5 py-1 text-xs font-medium text-primary">
              {user.role}
            </span>
            {user.id !== currentUserId && (
              <button
                onClick={() => handleDelete(user)}
                aria-label={`Remover ${user.name}`}
                className="rounded-lg p-2 text-muted transition hover:bg-red-500/10 hover:text-red-400"
              >
                <MdDelete />
              </button>
            )}
          </div>
        ))}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setOpen(false)}>
          <div
            className="w-full max-w-md rounded-2xl border border-border bg-surface p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-foreground">Adicionar pessoa</h2>
              <button
                onClick={() => setOpen(false)}
                className="rounded-lg p-2 text-muted transition hover:bg-surface-hover hover:text-foreground"
              >
                <MdClose />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-sm text-muted">Nome</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  minLength={2}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none ring-primary/40 focus:ring-2"
                  placeholder="Nome da pessoa"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm text-muted">Email</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none ring-primary/40 focus:ring-2"
                  placeholder="pessoa@email.com"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm text-muted">Senha</span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none ring-primary/40 focus:ring-2"
                  placeholder="••••••"
                />
              </label>

              {error && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">{error}</p>}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground hover:bg-surface-hover"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-primary-hover disabled:opacity-60"
                >
                  {loading ? "Salvando..." : "Salvar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
