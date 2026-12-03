import { Skeleton } from "@/app/components/ui/skeleton";
export default function HomeLoading() {
  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-[1400px] px-5 pt-24 sm:px-8 lg:px-12">
        <Skeleton className="h-10 w-2/3 max-w-md rounded-full bg-muted/50" />
        <Skeleton className="mt-4 h-10 w-1/2 max-w-sm rounded-full bg-muted/50" />
        <Skeleton className="mt-6 h-4 w-full max-w-lg rounded-full bg-muted" />

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton
              key={i}
              className="h-64 rounded-2xl bg-white shadow-sm"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
