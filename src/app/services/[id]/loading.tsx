import { Skeleton } from "@/components/ui/skeleton";

export default function ServiceDetailsLoading() {
  return (
    <main id="main" aria-busy="true" className="pb-16 sm:pb-24">
      <p role="status" className="sr-only">
        Loading service details
      </p>
      <div className="page-container pt-8 sm:pt-10">
        <Skeleton aria-hidden="true" className="h-6 w-32" />

        <section
          aria-hidden="true"
          className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(18rem,0.65fr)] lg:gap-12"
        >
          <div>
            <Skeleton className="aspect-[4/3] w-full rounded-3xl" />
            <Skeleton className="mt-8 h-4 w-28" />
            <Skeleton className="mt-4 h-10 w-2/3" />
            <Skeleton className="mt-5 h-20 w-full max-w-2xl" />
            <div className="mt-8 border-t border-border pt-6">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="mt-4 h-12 w-56" />
            </div>
          </div>

          <div className="lg:pt-2">
            <div className="rounded-3xl border border-border bg-card p-5 sm:p-7">
              <Skeleton className="h-6 w-24" />
              <Skeleton className="mt-5 h-7 w-2/3" />
              <Skeleton className="mt-3 h-5 w-1/2" />
              <Skeleton className="mt-8 h-8 w-1/2" />
              <Skeleton className="mt-5 h-5 w-1/3" />
              <Skeleton className="mt-7 h-12 w-full rounded-full" />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
