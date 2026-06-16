import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4">
      <main className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <h1 className="text-3xl font-bold text-slate-900">Servisni sledilnik</h1>
        <p className="mt-3 text-slate-600">
          Sledenje statusu popravil za lokalne servise – kolesarske delavnice,
          mehanike in podobno.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/dashboard"
            className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
          >
            Nadzorna plošča
          </Link>
        </div>
      </main>
    </div>
  );
}
