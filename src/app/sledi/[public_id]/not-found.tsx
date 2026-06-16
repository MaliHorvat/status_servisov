import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <h1 className="text-2xl font-bold text-slate-900">Popravilo ni bilo najdeno</h1>
      <p className="mt-2 text-slate-600">
        Preverite povezavo ali se obrnite na servis.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-lg bg-blue-600 px-5 py-2.5 font-semibold text-white hover:bg-blue-700"
      >
        Nazaj na začetek
      </Link>
    </div>
  );
}
