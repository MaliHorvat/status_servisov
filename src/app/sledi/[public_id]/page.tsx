import { notFound } from "next/navigation";
import RepairStepper from "@/components/RepairStepper";
import { createSupabaseAdmin } from "@/lib/supabase";
import type { RepairStatus } from "@/lib/constants";

interface PageProps {
  params: Promise<{ public_id: string }>;
}

export default async function SlediPage({ params }: PageProps) {
  const { public_id } = await params;
  const supabase = createSupabaseAdmin();

  const { data: repair, error } = await supabase
    .from("repairs")
    .select("item_name, status, price, updated_at")
    .eq("public_id", public_id)
    .single();

  if (error || !repair) {
    notFound();
  }

  const price = Number(repair.price ?? 0);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <div className="mx-auto max-w-lg px-4 py-10">
        <header className="mb-8 text-center">
          <p className="text-sm font-medium uppercase tracking-wider text-blue-600">
            Sledenje popravila
          </p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
            {repair.item_name}
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Koda: <span className="font-mono font-medium">{public_id}</span>
          </p>
        </header>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <RepairStepper currentStatus={repair.status as RepairStatus} />

          <div className="mt-8 rounded-xl bg-slate-50 p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600">Ocenjena cena</span>
              <span className="text-xl font-bold text-slate-900">
                {price.toFixed(2)} EUR
              </span>
            </div>
            {repair.status === "Pripravljeno za prevzem" && price > 0 && (
              <p className="mt-2 text-sm text-emerald-700">
                Vaš predmet je pripravljen za prevzem. Pričakujemo plačilo ob prevzemu.
              </p>
            )}
          </div>

          <p className="mt-6 text-center text-xs text-slate-400">
            Nazadnje posodobljeno:{" "}
            {new Date(repair.updated_at).toLocaleString("sl-SI")}
          </p>
        </div>
      </div>
    </div>
  );
}
