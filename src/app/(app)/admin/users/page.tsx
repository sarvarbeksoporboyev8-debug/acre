"use client";

import { useState } from "react";
import {
  Users,
  Plus,
  Trash2,
  ShieldCheck,
  Loader2,
  Search,
} from "lucide-react";
import { TopBar } from "@/components/app/top-bar";
import { useToast } from "@/components/providers/toast-provider";
import { useAsyncData } from "@/hooks/use-async-data";
import { SkeletonTable } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ui/error-state";
import { Dialog, ConfirmDialog } from "@/components/ui/dialog";

async function fetchUsers() {
  const token = localStorage.getItem("acre-token");
  const res = await fetch("/api/users", {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  const json = await res.json();
  if (!json.ok) throw new Error(json.error);
  return json.data as {
    id: number;
    login: string;
    name: string;
    initials: string;
    role: string;
    created_at: string;
  }[];
}

async function createUser(payload: {
  login: string;
  password: string;
  name: string;
  initials: string;
  role: string;
}) {
  const token = localStorage.getItem("acre-token");
  const res = await fetch("/api/users", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!json.ok) throw new Error(json.error);
  return json.data;
}

export default function AdminUsersPage() {
  const { toast } = useToast();
  const { state, refetch } = useAsyncData(fetchUsers);
  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [formLogin, setFormLogin] = useState("");
  const [formPassword, setFormPassword] = useState("");
  const [formName, setFormName] = useState("");
  const [formInitials, setFormInitials] = useState("");
  const [formRole, setFormRole] = useState("Аналитик");

  const filtered =
    state.status === "success"
      ? state.data.filter(
          (u) =>
            u.name.toLowerCase().includes(search.toLowerCase()) ||
            u.login.toLowerCase().includes(search.toLowerCase()) ||
            u.role.toLowerCase().includes(search.toLowerCase())
        )
      : [];

  const handleAdd = async () => {
    if (!formLogin.trim() || !formPassword.trim() || !formName.trim()) {
      toast("Заполните логин, пароль и имя", "warning");
      return;
    }
    setSubmitting(true);
    try {
      await createUser({
        login: formLogin,
        password: formPassword,
        name: formName,
        initials: formInitials || formName.slice(0, 2),
        role: formRole,
      });
      toast("Пользователь создан", "success");
      setAddOpen(false);
      setFormLogin("");
      setFormPassword("");
      setFormName("");
      setFormInitials("");
      setFormRole("Аналитик");
      refetch();
    } catch (e: any) {
      toast(e.message || "Ошибка создания пользователя", "error");
    }
    setSubmitting(false);
  };

  const openDelete = (id: number) => {
    setDeleteId(id);
    setDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    const token = localStorage.getItem("acre-token");
    try {
      const res = await fetch(`/api/users/${deleteId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error);
      toast("Пользователь удалён", "info");
      refetch();
    } catch (e: any) {
      toast(e.message || "Ошибка удаления", "error");
    }
    setDeleteOpen(false);
  };

  return (
    <>
      <TopBar title="Пользователи" breadcrumb="Администрирование" />
      <main className="flex-1 overflow-auto">
        <div className="mx-auto w-full max-w-6xl px-6 py-8 space-y-6">
          {/* Header */}
          <section className="rounded-xl border border-border bg-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="h-11 w-11 rounded-lg bg-primary text-primary-foreground grid place-items-center">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-semibold tracking-tight">
                  Управление пользователями
                </div>
                <div className="text-xs text-muted-foreground">
                  {state.status === "success" ? `${state.data.length} пользователей` : "Загрузка…"}
                </div>
              </div>
            </div>
            <button
              onClick={() => setAddOpen(true)}
              className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="h-4 w-4" />
              Добавить пользователя
            </button>
          </section>

          {state.status === "loading" || state.status === "idle" ? (
            <SkeletonTable rows={5} />
          ) : state.status === "error" ? (
            <ErrorState onRetry={refetch} />
          ) : (
            <section className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="px-5 py-3 border-b border-border">
                <div className="relative max-w-sm">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="search"
                    placeholder="Поиск по имени, логину, роли…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="h-9 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-ring/40"
                  />
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-muted/40 text-[11px] uppercase tracking-wide text-muted-foreground">
                    <tr>
                      <th className="text-left px-5 py-3">ID</th>
                      <th className="text-left px-2 py-3">Логин</th>
                      <th className="text-left px-2 py-3">Имя</th>
                      <th className="text-left px-2 py-3">Инициалы</th>
                      <th className="text-left px-2 py-3">Роль</th>
                      <th className="text-left px-2 py-3">Создан</th>
                      <th className="text-right px-5 py-3">Действия</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filtered.map((u) => (
                      <tr key={u.id} className="hover:bg-muted/30">
                        <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                          {u.id}
                        </td>
                        <td className="px-2 py-3 font-medium">{u.login}</td>
                        <td className="px-2 py-3">{u.name}</td>
                        <td className="px-2 py-3 text-muted-foreground">
                          {u.initials}
                        </td>
                        <td className="px-2 py-3">
                          <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2 py-0.5 text-[11px]">
                            <ShieldCheck className="h-3 w-3" />
                            {u.role}
                          </span>
                        </td>
                        <td className="px-2 py-3 text-xs text-muted-foreground">
                          {u.created_at
                            ? new Date(u.created_at).toLocaleDateString("ru-RU")
                            : "—"}
                        </td>
                        <td className="px-5 py-3 text-right">
                          <button
                            onClick={() => openDelete(u.id)}
                            className="h-8 w-8 rounded-md hover:bg-accent grid place-items-center text-muted-foreground"
                            title="Удалить"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {filtered.length === 0 && (
                      <tr>
                        <td
                          colSpan={7}
                          className="px-5 py-10 text-center text-sm text-muted-foreground"
                        >
                          Пользователи не найдены
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      </main>

      {/* Add User Dialog */}
      <Dialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Новый пользователь"
        description="Создайте учётную запись для коллеги."
      >
        <div className="space-y-3">
          <Field label="Логин" value={formLogin} onChange={setFormLogin} placeholder="a.akhmedov" />
          <Field label="Пароль" value={formPassword} onChange={setFormPassword} placeholder="минимум 6 символов" type="password" />
          <Field label="ФИО" value={formName} onChange={setFormName} placeholder="Ахмедов А. А." />
          <Field label="Инициалы" value={formInitials} onChange={setFormInitials} placeholder="АА" />
          <div>
            <label className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              Роль
            </label>
            <select
              value={formRole}
              onChange={(e) => setFormRole(e.target.value)}
              className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option>Аналитик</option>
              <option>Комплаенс-офицер</option>
              <option>Аудитор</option>
              <option>Администратор</option>
            </select>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 pt-4">
          <button
            onClick={() => setAddOpen(false)}
            className="inline-flex h-10 items-center rounded-md border border-border bg-background px-4 text-sm hover:bg-accent"
          >
            Отмена
          </button>
          <button
            onClick={handleAdd}
            disabled={submitting}
            className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Создать
          </button>
        </div>
      </Dialog>

      {/* Delete Confirm */}
      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Удалить пользователя?"
        description={`Вы уверены, что хотите удалить пользователя ID ${deleteId}? Это действие нельзя отменить.`}
        confirmText="Удалить"
        variant="danger"
      />
    </>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  type?: string;
}) {
  return (
    <div>
      <label className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring/40"
      />
    </div>
  );
}
