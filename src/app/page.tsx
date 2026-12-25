import type { Metadata } from "next";
import ServiceCatalog from "@/components/service-catalog";
import { demoServices } from "@/lib/data";

export const metadata: Metadata = {
  title: "Explore services | hotspots",
  description: "Browse a sample collection of beauty services and providers.",
};

export default function HomePage() {
  return (
    <main id="main" className="pb-16 sm:pb-24">
      <section className="relative overflow-hidden bg-secondary/35">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-28 -top-44 size-[28rem] rounded-full bg-accent/65 blur-3xl"
        />
        <div className="page-container relative py-20 sm:py-24 lg:py-28">
          <h1 className="max-w-3xl text-4xl font-medium leading-[1.08] tracking-[-0.055em] text-foreground sm:text-5xl lg:text-6xl">
            Find your next
            <span className="mt-1 block font-serif italic font-normal text-primary">
              feel-good moment.
            </span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            Explore beauty services from independent providers, all in one
            thoughtful little place.
          </p>
        </div>
      </section>

      <ServiceCatalog services={demoServices} />
    </main>
  );
}
