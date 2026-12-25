import { Skeleton } from "@/components/ui/skeleton";

export default function ProviderDetailsLoading() {
  return (
    <main id="main" aria-busy="true" className="pb-16 sm:pb-24">
      <p role="status" className="sr-only">
        Loading provider details
      </p>
      <div className="page-container space-y-8 pt-8 sm:pt-10">
        <Skeleton aria-hidden="true" className="h-6 w-32" />
        <div className="flex items-center gap-4">
          <Skeleton className="size-16 rounded-2xl" />
          <div className="space-y-3">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-9 w-64" />
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }, (_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-3xl border border-border bg-card p-5"
            >
              <Skeleton className="aspect-[4/3] w-full" />
              <Skeleton className="mt-5 h-6 w-2/3" />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
