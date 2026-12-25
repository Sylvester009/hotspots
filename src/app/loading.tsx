import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <main id="main" aria-busy="true" className="pb-16 sm:pb-24">
      <p role="status" className="sr-only">
        Loading services
      </p>
      <section className="bg-secondary/35">
        <div className="page-container py-20 sm:py-24 lg:py-28">
          <Skeleton className="h-12 w-full max-w-2xl" />
          <Skeleton className="mt-5 h-6 w-full max-w-xl" />
        </div>
      </section>
      <section
        aria-hidden="true"
        className="page-container grid grid-cols-1 gap-5 pt-12 sm:grid-cols-2 sm:gap-6 sm:pt-16 lg:grid-cols-3"
      >
        {Array.from({ length: 6 }, (_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-3xl border border-border bg-card p-5"
          >
            <Skeleton className="aspect-[4/3] w-full" />
            <Skeleton className="mt-5 h-6 w-2/3" />
            <Skeleton className="mt-3 h-10 w-full" />
            <Skeleton className="mt-5 h-5 w-1/2" />
          </div>
        ))}
      </section>
    </main>
  );
}
