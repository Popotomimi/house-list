"use client";

import { FormEvent, useEffect, useState } from "react";
import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { MdHome, MdLock, MdMail, MdPerson } from "react-icons/md";

type Mode = "loading" | "setup" | "login";

export default function LoginPage() {
  const router = useRouter();
  const { status } = useSession();
  const [mode, setMode] = useState<Mode>("loading");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (status === "authenticated") {
      router.replace("/");
    }
  }, [status, router]);

  useEffect(() => {
    async function checkSetup() {
      try {
        const res = await fetch("/api/setup");
        const data = await res.json();
        setMode(data.needsSetup ? "setup" : "login");
      } catch {
        setMode("login");
      }
    }
    checkSetup();
  }, []);

  async function handleSetup(e: FormEvent) {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const res = await fetch("/api/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erro ao criar conta");
        return;
      }
      setInfo("Conta criada. Entrando...");
      const login = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });
      if (login?.error) {
        setMode("login");
        setInfo("Conta criada. Faça login.");
      } else {
        router.push("/");
        router.refresh();
      }
    } catch {
      setError("Erro de conexão");
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });
      if (result?.error) {
        setError("Email ou senha inválidos");
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setError("Erro de conexão");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-xl sm:p-8">
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <MdHome className="text-2xl" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">House List</p>
            <h1 className="mt-2 text-2xl font-semibold text-foreground">
              {mode === "setup" ? "Criar primeira conta" : "Entrar"}
            </h1>
            <p className="mt-1 text-sm text-muted">
              {mode === "setup"
                ? "Cadastre o primeiro admin para começar."
                : "Acesse a lista da nossa casa."}
            </p>
          </div>
        </div>

        {mode === "loading" ? (
          <p className="py-8 text-center text-sm text-muted">Carregando...</p>
        ) : (
          <form onSubmit={mode === "setup" ? handleSetup : handleLogin} className="space-y-4">
            {mode === "setup" && (
              <label className="block">
                <span className="mb-1.5 block text-sm text-muted">Nome</span>
                <div className="relative">
                  <MdPerson className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full rounded-lg border border-border bg-background py-2.5 pl-10 pr-3 text-sm text-foreground outline-none ring-primary/40 placeholder:text-zinc-500 focus:ring-2"
                    placeholder="Seu nome"
                  />
                </div>
              </label>
            )}

            <label className="block">
              <span className="mb-1.5 block text-sm text-muted">Email</span>
              <div className="relative">
                <MdMail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full rounded-lg border border-border bg-background py-2.5 pl-10 pr-3 text-sm text-foreground outline-none ring-primary/40 placeholder:text-zinc-500 focus:ring-2"
                  placeholder="voce@email.com"
                />
              </div>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm text-muted">Senha</span>
              <div className="relative">
                <MdLock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  className="w-full rounded-lg border border-border bg-background py-2.5 pl-10 pr-3 text-sm text-foreground outline-none ring-primary/40 placeholder:text-zinc-500 focus:ring-2"
                  placeholder="••••••"
                />
              </div>
            </label>

            {error && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">{error}</p>}
            {info && <p className="rounded-lg bg-green-500/10 px-3 py-2 text-sm text-green-400">{info}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Aguarde..." : mode === "setup" ? "Criar conta e entrar" : "Entrar"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
