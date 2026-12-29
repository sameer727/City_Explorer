export default function SkeletonCard({ tall = false }) {
  return (
    <div className="overflow-hidden rounded-[20px] border border-sand bg-white dark:border-night-border dark:bg-night-surface">
      <div className={`animate-pulse bg-sand-soft dark:bg-night-elevated ${tall ? 'h-60' : 'h-48'}`} />
      <div className="space-y-2.5 p-5">
        <div className="h-3 w-20 animate-pulse rounded-full bg-sand-soft dark:bg-night-elevated" />
        <div className="h-5 w-2/3 animate-pulse rounded-md bg-sand-soft dark:bg-night-elevated" />
        <div className="h-3.5 w-1/2 animate-pulse rounded-md bg-sand-soft/80 dark:bg-night-elevated/80" />
        <div className="h-3.5 w-full animate-pulse rounded-md bg-sand-soft/70 dark:bg-night-elevated/70" />
      </div>
    </div>
  );
}
