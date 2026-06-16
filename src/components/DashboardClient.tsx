"use client";

import { useCallback, useEffect, useState } from "react";
import { REPAIR_STATUSES, type RepairStatus } from "@/lib/constants";
import type { Repair } from "@/lib/types";

interface EditableRepair extends Repair {
  draftStatus: RepairStatus;
  draftPrice: string;
  saving: boolean;
  saved: boolean;
  error: string;
}

function toEditable(repair: Repair): EditableRepair {
  return {
    ...repair,
    draftStatus: repair.status,
    draftPrice: String(repair.price ?? 0),
    saving: false,
    saved: false,
    error: "",
  };
}

export default function DashboardClient() {
  const [repairs, setRepairs] = useState<EditableRepair[]>([]);
  const [loading, setLoading] = useState(true);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [itemName, setItemName] = useState("");

  const loadRepairs = useCallback(async () => {
    try {
      const res = await fetch("/api/repairs");
      if (!res.ok) throw new Error("Napaka pri nalaganju");
      const data: Repair[] = await res.json();
      setRepairs(data.map(toEditable));
    } catch {
      setFormError("Ni bilo mogoče naložiti popravil");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRepairs();
  }, [loadRepairs]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/repairs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: customerName,
          customer_phone: customerPhone,
          item_name: itemName,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setFormError(data.error || "Ustvarjanje ni uspelo");
        return;
      }

      setRepairs((prev) => [toEditable(data), ...prev]);
      setCustomerName("");
      setCustomerPhone("");
      setItemName("");
      setFormSuccess(
        `Novo popravilo ustvarjeno. Sledenje: /sledi/${data.public_id}`
      );
    } catch {
      setFormError("Napaka pri povezavi s strežnikom");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSave(id: string) {
    setRepairs((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, saving: true, saved: false, error: "" } : r
      )
    );

    const repair = repairs.find((r) => r.id === id);
    if (!repair) return;

    try {
      const res = await fetch(`/api/repairs/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: repair.draftStatus,
          price: repair.draftPrice,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setRepairs((prev) =>
          prev.map((r) =>
            r.id === id
              ? { ...r, saving: false, error: data.error || "Shranjevanje ni uspelo" }
              : r
          )
        );
        return;
      }

      setRepairs((prev) =>
        prev.map((r) =>
          r.id === id
            ? {
                ...toEditable(data),
                saving: false,
                saved: true,
              }
            : r
        )
      );

      setTimeout(() => {
        setRepairs((prev) =>
          prev.map((r) => (r.id === id ? { ...r, saved: false } : r))
        );
      }, 2000);
    } catch {
      setRepairs((prev) =>
        prev.map((r) =>
          r.id === id
            ? { ...r, saving: false, error: "Napaka pri povezavi" }
            : r
        )
      );
    }
  }

  async function handleLogout() {
    await fetch("/api/auth", { method: "DELETE" });
    window.location.href = "/dashboard/prijava";
  }

  const appUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_APP_URL || "";

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Nadzorna plošča</h1>
          <p className="text-slate-600">Upravljanje servisnih naročil</p>
        </div>
        <button
          onClick={handleLogout}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Odjava
        </button>
      </header>

      <section className="mb-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          Novo popravilo
        </h2>

        <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Ime stranke
            </label>
            <input
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              placeholder="npr. Janez Novak"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Telefon
            </label>
            <input
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              placeholder="npr. 041 123 456"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Predmet
            </label>
            <input
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              placeholder="npr. Kolo Specialized Rockhopper"
              required
            />
          </div>
          <div className="sm:col-span-3">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-blue-600 px-5 py-2.5 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {submitting ? "Ustvarjanje..." : "Dodaj popravilo"}
            </button>
          </div>
        </form>

        {formError && (
          <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {formError}
          </p>
        )}
        {formSuccess && (
          <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
            {formSuccess}
          </p>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-900">
            Aktivna popravila
          </h2>
        </div>

        {loading ? (
          <p className="px-6 py-8 text-slate-500">Nalaganje...</p>
        ) : repairs.length === 0 ? (
          <p className="px-6 py-8 text-slate-500">Ni še nobenih popravil.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {repairs.map((repair) => (
              <div
                key={repair.id}
                className="flex flex-col gap-4 px-6 py-5 lg:flex-row lg:items-end lg:justify-between"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="font-semibold text-slate-900">{repair.item_name}</p>
                  <p className="text-sm text-slate-600">
                    {repair.customer_name} · {repair.customer_phone}
                  </p>
                  <a
                    href={`${appUrl}/sledi/${repair.public_id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block text-sm font-medium text-blue-600 hover:underline"
                  >
                    /sledi/{repair.public_id}
                  </a>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-500">
                      Status
                    </label>
                    <select
                      value={repair.draftStatus}
                      onChange={(e) =>
                        setRepairs((prev) =>
                          prev.map((r) =>
                            r.id === repair.id
                              ? {
                                  ...r,
                                  draftStatus: e.target.value as RepairStatus,
                                }
                              : r
                          )
                        )
                      }
                      className="w-full min-w-[180px] rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                    >
                      {REPAIR_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-500">
                      Cena (EUR)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={repair.draftPrice}
                      onChange={(e) =>
                        setRepairs((prev) =>
                          prev.map((r) =>
                            r.id === repair.id
                              ? { ...r, draftPrice: e.target.value }
                              : r
                          )
                        )
                      }
                      className="w-full min-w-[120px] rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                    />
                  </div>

                  <button
                    onClick={() => handleSave(repair.id)}
                    disabled={repair.saving}
                    className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                  >
                    {repair.saving
                      ? "Shranjevanje..."
                      : repair.saved
                        ? "Shranjeno ✓"
                        : "Shrani"}
                  </button>
                </div>

                {repair.error && (
                  <p className="text-sm text-red-600 lg:basis-full">{repair.error}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
