export function LiveSkeleton({ tall = false }: { tall?: boolean }) {
  return (
    <div role="status" aria-busy="true" aria-label="Loading your code" className={`animate-pulse bg-current/10 ${tall ? "h-full" : "h-40 rounded-lg"}`} />
  );
}
