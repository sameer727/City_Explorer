export default function SkeletonCard({ tall = false }) {
  return (
    <div className="overflow-hidden rounded-[2.2rem] border-4 border-[#1E1B4B]/20 bg-white dark:bg-slate-950 shadow-soft">
      <div className={`animate-pulse bg-indigo-100 dark:bg-slate-800 ${tall ? 'h-56' : 'h-48'}`} />
      <div className="space-y-3 p-5">
        <div className="h-5 w-2/3 animate-pulse rounded-full bg-indigo-100 dark:bg-slate-800" />
        <div className="h-3.5 w-1/2 animate-pulse rounded-full bg-indigo-100/80 dark:bg-slate-800/80" />
        <div className="h-3.5 w-5/6 animate-pulse rounded-full bg-indigo-100/80 dark:bg-slate-800/80" />
      </div>
    </div>
  );
}
