"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import {
  MdAdd,
  MdCheckCircle,
  MdClose,
  MdDelete,
  MdEdit,
  MdImage,
  MdLink,
  MdRadioButtonUnchecked,
  MdRefresh,
  MdThumbDown,
  MdThumbUp,
} from "react-icons/md";

export type ItemCardData = {
  id: string;
  title: string;
  url: string;
  imageUrl?: string;
  price?: number;
  notes?: string;
  purchased: boolean;
  likeCount: number;
  dislikeCount: number;
  myVote: "like" | "dislike" | null;
};

type Props = {
  categoryId: string;
  items: ItemCardData[];
};

type FormState = {
  title: string;
  url: string;
  price: string;
  notes: string;
};

const emptyForm: FormState = { title: "", url: "", price: "", notes: "" };

export function ItemManager({ categoryId, items }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [votingId, setVotingId] = useState<string | null>(null);
  const [refreshingId, setRefreshingId] = useState<string | null>(null);
  const [refreshingAll, setRefreshingAll] = useState(false);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setOpen(true);
  }

  function openEdit(item: ItemCardData) {
    setEditingId(item.id);
    setForm({
      title: item.title,
      url: item.url,
      price: item.price ? String(item.price) : "",
      notes: item.notes || "",
    });
    setError("");
    setOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const payload: Record<string, string | number> = {
        title: form.title,
        url: form.url,
        notes: form.notes,
      };
      if (form.price) payload.price = Number(form.price);

      const res = await fetch(editingId ? `/api/items/${editingId}` : "/api/items", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingId ? payload : { ...payload, categoryId }),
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

  async function togglePurchased(item: ItemCardData) {
    setBusyId(item.id);
    try {
      const res = await fetch(`/api/items/${item.id}/purchased`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ purchased: !item.purchased }),
      });
      if (res.ok) router.refresh();
      else {
        const data = await res.json();
        window.alert(data.error || "Erro ao atualizar");
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleVote(item: ItemCardData, vote: "like" | "dislike") {
    setVotingId(item.id);
    try {
      const res = await fetch(`/api/items/${item.id}/vote`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vote: item.myVote === vote ? null : vote }),
      });
      if (res.ok) router.refresh();
      else {
        const data = await res.json();
        window.alert(data.error || "Erro ao registrar voto");
      }
    } catch {
      window.alert("Erro de conexão");
    } finally {
      setVotingId(null);
    }
  }

  async function refreshImage(item: ItemCardData) {
    const key = `single:${item.id}`;
    setRefreshingId(key);
    try {
      const res = await fetch(`/api/items/${item.id}/refresh-image`, { method: "POST" });
      if (res.ok) router.refresh();
      else {
        const data = await res.json();
        window.alert(data.error || "Erro ao buscar imagem");
      }
    } finally {
      setRefreshingId(null);
    }
  }

  async function refreshAllImages() {
    setRefreshingAll(true);
    try {
      const missing = items.filter((item) => !item.imageUrl);
      let updated = 0;
      for (const item of missing) {
        const res = await fetch(`/api/items/${item.id}/refresh-image`, { method: "POST" });
        if (res.ok) updated += 1;
      }
      if (updated > 0) router.refresh();
      else if (missing.length > 0) window.alert("Não foi possível encontrar as imagens.");
    } finally {
      setRefreshingAll(false);
    }
  }

  async function handleDelete(item: ItemCardData) {
    if (!window.confirm(`Excluir "${item.title}"?`)) return;
    const res = await fetch(`/api/items/${item.id}`, { method: "DELETE" });
    if (res.ok) router.refresh();
    else {
      const data = await res.json();
      window.alert(data.error || "Erro ao excluir");
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-3.5 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-primary-hover"
        >
          <MdAdd className="text-lg" />
          Adicionar link
        </button>
        {items.some((item) => !item.imageUrl) && (
          <button
            onClick={refreshAllImages}
            disabled={refreshingAll}
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3.5 py-2 text-sm font-medium text-foreground transition hover:bg-surface-hover disabled:opacity-60"
          >
            <MdRefresh className={refreshingAll ? "animate-spin text-lg" : "text-lg"} />
            Buscar imagens
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface/40 px-6 py-14 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-surface text-muted">
            <MdLink className="text-2xl" />
          </div>
          <h2 className="text-lg font-medium text-foreground">Nenhum item nesta categoria</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted">
            Cole um link de produto para aparecer a imagem e acompanhar se já foi comprado.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <article
              key={item.id}
              className={`flex flex-col overflow-hidden rounded-2xl border bg-surface transition ${
                item.purchased ? "border-primary/30 opacity-70" : "border-border hover:border-primary/40"
              }`}
            >
              <div className="relative flex h-40 items-center justify-center overflow-hidden bg-background">
                {item.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-contain p-3"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <MdImage className="text-4xl text-zinc-700" />
                    <button
                      onClick={() => refreshImage(item)}
                      disabled={refreshingId === `single:${item.id}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs text-muted transition hover:bg-surface-hover hover:text-foreground disabled:opacity-60"
                    >
                      <MdRefresh className={refreshingId === `single:${item.id}` ? "animate-spin" : ""} />
                      Buscar imagem
                    </button>
                  </div>
                )}
                <div className="absolute right-2 top-2 flex gap-1 rounded-lg bg-background/80 p-1 backdrop-blur">
                  <button
                    onClick={() => openEdit(item)}
                    aria-label={`Editar ${item.title}`}
                    className="rounded-md p-1.5 text-muted transition hover:bg-surface-hover hover:text-foreground"
                  >
                    <MdEdit />
                  </button>
                  <button
                    onClick={() => handleDelete(item)}
                    aria-label={`Excluir ${item.title}`}
                    className="rounded-md p-1.5 text-muted transition hover:bg-red-500/10 hover:text-red-400"
                  >
                    <MdDelete />
                  </button>
                </div>
              </div>

              <div className="flex flex-1 flex-col gap-3 p-4">
                <div>
                  <h3 className="line-clamp-2 font-medium text-foreground">{item.title}</h3>
                  {item.price !== undefined && (
                    <p className="mt-1 text-sm font-medium text-primary">
                      {item.price.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                    </p>
                  )}
                  {item.notes && <p className="mt-1 line-clamp-2 text-xs text-muted">{item.notes}</p>}
                </div>

                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-muted transition hover:text-foreground"
                >
                  <MdLink /> Ver link
                </a>

                <div className="mt-auto flex gap-2">
                  <button
                    onClick={() => handleVote(item, "like")}
                    disabled={votingId === item.id}
                    aria-pressed={item.myVote === "like"}
                    aria-label={`Curtir ${item.title}`}
                    className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition disabled:opacity-60 ${
                      item.myVote === "like"
                        ? "border-primary/40 bg-primary/10 text-primary"
                        : "border-border bg-background text-muted hover:bg-surface-hover hover:text-foreground"
                    }`}
                  >
                    <MdThumbUp />
                    {item.likeCount}
                  </button>
                  <button
                    onClick={() => handleVote(item, "dislike")}
                    disabled={votingId === item.id}
                    aria-pressed={item.myVote === "dislike"}
                    aria-label={`Descurtir ${item.title}`}
                    className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition disabled:opacity-60 ${
                      item.myVote === "dislike"
                        ? "border-red-500/40 bg-red-500/10 text-red-400"
                        : "border-border bg-background text-muted hover:bg-surface-hover hover:text-foreground"
                    }`}
                  >
                    <MdThumbDown />
                    {item.dislikeCount}
                  </button>
                </div>

                <button
                  onClick={() => togglePurchased(item)}
                  disabled={busyId === item.id}
                  className={`inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition disabled:opacity-60 ${
                    item.purchased
                      ? "border-primary/40 bg-primary/10 text-primary hover:bg-primary/20"
                      : "border-border bg-background text-foreground hover:bg-surface-hover"
                  }`}
                >
                  {item.purchased ? <MdCheckCircle /> : <MdRadioButtonUnchecked />}
                  {item.purchased ? "Comprado" : "Marcar como comprado"}
                </button>
              </div>
            </article>
          ))}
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
                {editingId ? "Editar item" : "Adicionar item"}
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
                <span className="mb-1.5 block text-sm text-muted">Nome do item</span>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                  minLength={2}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none ring-primary/40 focus:ring-2"
                  placeholder="Ex.: Geladeira Brastemp 375L"
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-sm text-muted">Link do produto</span>
                <input
                  type="url"
                  value={form.url}
                  onChange={(e) => setForm({ ...form, url: e.target.value })}
                  required
                  className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none ring-primary/40 focus:ring-2"
                  placeholder="https://..."
                />
              </label>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-sm text-muted">Preço (opcional)</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none ring-primary/40 focus:ring-2"
                    placeholder="0,00"
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-sm text-muted">Observação</span>
                  <input
                    type="text"
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none ring-primary/40 focus:ring-2"
                    placeholder="Ex.: cor branca"
                  />
                </label>
              </div>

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
