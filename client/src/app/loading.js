export default function Loading() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center">
        <span className="loading loading-spinner loading-lg text-teal-700"></span>
        <p className="mt-4 text-slate-500">Loading...</p>
      </div>
    </div>
  );
}
