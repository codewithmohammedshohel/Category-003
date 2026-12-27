"use client";

export default function GlobalError({ error, reset }) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <h2 className="text-2xl font-bold text-slate-900">Something went wrong</h2>
        <p className="mt-3 text-slate-600">An unexpected error occurred. Please try again.</p>
        <button onClick={() => reset()} className="mt-6 px-6 py-2.5 rounded-lg bg-teal-700 text-white font-semibold hover:bg-teal-800">
          Try Again
        </button>
      </div>
    </div>
  );
}
