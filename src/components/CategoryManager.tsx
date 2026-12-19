"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { IconType } from "react-icons";
import {
  MdBed,
  MdAdd,
  MdCategory,
  MdChair,
  MdClose,
  MdDelete,
  MdEdit,
  MdKitchen,
  MdLocalLaundryService,
  MdMicrowave,
  MdShower,
} from "react-icons/md";

export type CategoryCardData = {
  id: string;
  name: string;
  slug: string;
  icon?: string;
  totalItems: number;
  pendingItems: number;
};

type Props = {
  categories: CategoryCardData[];
};

const iconMap: Record<string, IconType> = {
  MdKitchen,
  MdLocalLaundryService,
  MdMicrowave,
  MdBed,
  MdChair,
  MdShower,
  MdCategory,
};

const iconOptions = [
  { value: "MdKitchen", label: "Cozinha" },
  { value: "MdLocalLaundryService", label: "Lavanderia" },
  { value: "MdMicrowave", label: "Micro-ondas" },
  { value: "MdBed", label: "Quarto" },
  { value: "MdChair", label: "Sala" },
  { value: "MdShower", label: "Banheiro" },
  { value: "MdCategory", label: "Outros" },
];

export function CategoryManager({ categories }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("MdCategory");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function openCreate() {
    setEditingId(null);
    setName("");
    setIcon("MdCategory");
    setError("");
    setOpen(true);
  }

  function openEdit(category: CategoryCardData) {
    setEditingId(category.id);
    setName(category.name);
    setIcon(category.icon || "MdCategory");
    setError("");
    setOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(editingId ? `/api/categories/${editingId}` : "/api/categories", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, icon }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erro ao salvar");
        return;
      }
      setOpen(false);
      router.refresh();
    } catch {
      setError("Erro de conexão");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(category: CategoryCardData) {
    if (!window.confirm(`Excluir "${category.name}" e todos os itens desta categoria?`)) return;
    const res = await fetch(`/api/categories/${category.id}`, { method: "DELETE" });
    if (res.ok) router.refresh();
    else {
      const data = await res.json();
      window.alert(data.error || "Erro ao excluir");
    }
  }

  return (
    <>
      <button
        onClick={openCreate}
        className="inline-flex items-center gap-2 rounded-lg bg-primary px-3.5 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-primary-hover"
      >
        <MdAdd className="text-lg" />
        Nova categoria
      </button>

      {categories.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface/40 px-6 py-14 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-surface text-muted">
            <MdCategory className="text-2xl" />
          </div>
          <h2 className="text-lg font-medium text-foreground">Nenhuma categoria ainda</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted">
            Crie categorias como Geladeira, Micro-ondas ou Máquina de lavar para começar.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const Icon = iconMap[category.icon || ""] ?? MdCategory;
            return (
            <div
              key={category.id}
              className="group relative rounded-2xl border border-border bg-surface p-5 transition hover:border-primary/40"
            >
              <div className="absolute right-3 top-3 flex gap-1">
                <button
                  onClick={() => openEdit(category)}
                  aria-label={`Editar ${category.name}`}
                  className="rounded-lg p-2 text-muted transition hover:bg-surface-hover hover:text-foreground"
                >
                  <MdEdit />
                </button>
                <button
                  onClick={() => handleDelete(category)}
                  aria-label={`Excluir ${category.name}`}
                  className="rounded-lg p-2 text-muted transition hover:bg-red-500/10 hover:text-red-400"
                >
                  <MdDelete />
                </button>
              </div>

              <Link href={`/categorias/${category.id}`} className="block">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
                  <Icon className="text-2xl" />
                </div>
                <h2 className="pr-16 text-lg font-semibold text-foreground">{category.name}</h2>
                <div className="mt-3 flex items-center gap-3 text-xs text-muted">
                  <span>{category.totalItems} {category.totalItems === 1 ? "item" : "itens"}</span>
                  <span className="h-1 w-1 rounded-full bg-zinc-600" />
                  <span className={category.pendingItems > 0 ? "text-amber-400" : "text-primary"}>
                    {category.pendingItems > 0
                      ? `${category.pendingItems} pendente${category.pendingItems === 1 ? "" : "s"}`
                      : "tudo comprado"}
                  </span>
                </div>
              </Link>
            </div>
            );
          })}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setOpen(false)}>
          <div
            className="w-full max-w-md rounded-2xl border border-border bg-surface p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-foreground">
                {editingId ? "Editar categoria" : "Nova categoria"}
              </h2>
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
                  placeholder="Ex.: Geladeira"
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-sm text-muted">Ícone</span>
                <select
                  value={icon}
                  onChange={(e) => setIcon(e.target.value)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none ring-primary/40 focus:ring-2"
                >
                  {iconOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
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
