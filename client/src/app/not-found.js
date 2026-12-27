import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center">
        <p className="text-6xl font-bold text-teal-700">404</p>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">Page Not Found</h1>
        <p className="mt-2 text-slate-600">The page you are looking for doesn&apos;t exist or was moved.</p>
        <Link href="/" className="inline-block mt-6 px-6 py-2.5 rounded-lg bg-teal-700 text-white font-semibold hover:bg-teal-800">
          Go Home
        </Link>
      </div>
    </div>
  );
}
