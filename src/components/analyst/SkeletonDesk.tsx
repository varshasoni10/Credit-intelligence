export function SkeletonDesk() {
  return (
    <div className="space-y-6" aria-hidden>
      <div className="h-8 w-40 animate-pulse bg-white/5" />
      <div className="h-16 w-full max-w-xl animate-pulse bg-white/5" />
      <div className="h-24 w-full animate-pulse bg-white/4" />
      <div className="grid gap-3 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-28 animate-pulse border border-[var(--line)] bg-white/3" />
        ))}
      </div>
    </div>
  );
}
