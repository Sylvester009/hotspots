"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock3,
  UserRound,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { DemoService } from "@/lib/data";

const PAGE_SIZE = 6;

const formatPrice = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

export default function ServiceCatalog({
  services,
}: {
  services: DemoService[];
}) {
  const [category, setCategory] = useState("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [page, setPage] = useState(1);

  const categories = useMemo(
    () => [...new Set(services.map((service) => service.category))].sort(),
    [services],
  );
  const filteredServices = services.filter((service) => {
    const matchesCategory = category === "all" || service.category === category;
    const matchesMinimum = minPrice === "" || service.price >= Number(minPrice);
    const matchesMaximum = maxPrice === "" || service.price <= Number(maxPrice);

    return matchesCategory && matchesMinimum && matchesMaximum;
  });
  const hasActiveFilters =
    category !== "all" || minPrice !== "" || maxPrice !== "";
  const pageCount = Math.max(1, Math.ceil(filteredServices.length / PAGE_SIZE));
  const pageServices = filteredServices.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  );

  function clearFilters() {
    setCategory("all");
    setMinPrice("");
    setMaxPrice("");
    setPage(1);
  }

  return (
    <section
      id="service-list"
      aria-labelledby="service-list-heading"
      className="page-container scroll-mt-8 pt-12 sm:pt-16"
    >
      <div className="mb-7 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.19em] text-primary">
            The hotspots
          </p>
          <h2
            id="service-list-heading"
            className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-foreground sm:text-3xl"
          >
            Explore services
          </h2>
        </div>
        <p role="status" className="text-sm text-muted-foreground">
          Showing{" "}
          {filteredServices.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1}
          {"–"}
          {Math.min(page * PAGE_SIZE, filteredServices.length)} of{" "}
          {filteredServices.length}{" "}
          {filteredServices.length === 1 ? "service" : "services"}
        </p>
      </div>

      <div
        role="group"
        aria-label="Filter services"
        className="mb-7 grid gap-4 rounded-2xl border border-border bg-card p-4 sm:mb-8 sm:grid-cols-[minmax(12rem,1fr)_minmax(0,2fr)_auto] sm:items-end sm:p-5"
      >
        <div className="grid gap-4">
          <label
            htmlFor="service-category"
            className="text-sm font-medium text-foreground"
          >
            Category
          </label>
          <div className="relative flex items-center gap-2">
            <select
              id="service-category"
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                setPage(1);
              }}
              className="min-h-11 w-full rounded-xl border border-input bg-background px-4 py-2 text-base text-foreground shadow-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 sm:text-sm"
            >
              <option value="all">All categories</option>
              {categories.map((serviceCategory) => (
                <option key={serviceCategory} value={serviceCategory}>
                  {serviceCategory}
                </option>
              ))}
            </select>
          </div>
        </div>

        <fieldset className="grid gap-2">
          <legend className="mb-2 text-sm font-medium text-foreground">
            Price range (NGN)
          </legend>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <label
                htmlFor="service-min-price"
                className="text-xs text-muted-foreground"
              >
                Minimum
              </label>
              <Input
                id="service-min-price"
                type="number"
                min="0"
                step="500"
                inputMode="numeric"
                placeholder="Any"
                value={minPrice}
                onChange={(event) => {
                  setMinPrice(event.target.value);
                  setPage(1);
                }}
              />
            </div>
            <div className="grid gap-1.5">
              <label
                htmlFor="service-max-price"
                className="text-xs text-muted-foreground"
              >
                Maximum
              </label>
              <Input
                id="service-max-price"
                type="number"
                min="0"
                step="500"
                inputMode="numeric"
                placeholder="Any"
                value={maxPrice}
                onChange={(event) => {
                  setMaxPrice(event.target.value);
                  setPage(1);
                }}
              />
            </div>
          </div>
        </fieldset>

        {hasActiveFilters ? (
          <Button
            type="button"
            variant="outline"
            onClick={clearFilters}
            className="w-full sm:w-auto"
          >
            Clear filters
          </Button>
        ) : (
          <span className="hidden sm:block" aria-hidden="true" />
        )}
      </div>

      {pageServices.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {pageServices.map((service, index) => (
            <Card
              key={service.id}
              className="h-full overflow-hidden rounded-3xl border-border/80 bg-card shadow-sm"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                <Image
                  src={service.imageUrl}
                  alt={`${service.name} offered by ${service.provider}`}
                  fill
                  loading={index < 3 ? "eager" : "lazy"}
                  sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                  className="object-cover"
                />
                <Badge
                  variant="secondary"
                  className="absolute left-4 top-4 border border-background/60 bg-background/90 text-secondary-foreground backdrop-blur"
                >
                  {service.category}
                </Badge>
              </div>

              <CardContent className="p-5 sm:p-6">
                <div className="min-w-0">
                  <CardTitle className="text-lg leading-snug">
                    {service.name}
                  </CardTitle>
                  <CardDescription className="mt-2 line-clamp-2 min-h-12">
                    {service.description}
                  </CardDescription>
                </div>

                <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                  <UserRound aria-hidden="true" size={16} />
                  <span className="truncate">{service.provider}</span>
                </div>

                <div className="mt-5 flex items-end justify-between gap-3 border-t border-border pt-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Starting at</p>
                    <p className="mt-1 text-base font-semibold text-foreground">
                      {formatPrice.format(service.price)}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <Clock3 aria-hidden="true" size={14} />
                    {service.durationMinutes} min
                  </span>
                </div>
                <Link
                  href={`/services/${service.id}`}
                  aria-label={`View details for ${service.name}`}
                  className="mt-5 inline-flex min-h-11 items-center gap-2 font-medium text-primary underline-offset-4 hover:underline focus-visible:rounded-md"
                >
                  View details
                  <ArrowRight aria-hidden="true" size={16} />
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-card/60 px-5 py-12 text-center">
          <h3 className="text-lg font-semibold text-foreground">
            {services.length === 0
              ? "No services available yet"
              : "No services match these filters"}
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">
            {services.length === 0
              ? "Please check back later."
              : "Try a different category or price range."}
          </p>
          {hasActiveFilters && (
            <Button
              type="button"
              variant="outline"
              onClick={clearFilters}
              className="mt-5"
            >
              Clear filters
            </Button>
          )}
        </div>
      )}

      {filteredServices.length > PAGE_SIZE && (
        <nav
          aria-label="Service results pagination"
          className="mt-8 flex items-center justify-center gap-4"
        >
          <Button
            type="button"
            variant="outline"
            onClick={() => setPage((currentPage) => currentPage - 1)}
            disabled={page === 1}
            aria-label="Previous page"
          >
            <ChevronLeft aria-hidden="true" />
            Previous
          </Button>
          <p
            aria-live="polite"
            className="min-w-24 text-center text-sm text-muted-foreground"
          >
            Page {page} of {pageCount}
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={() => setPage((currentPage) => currentPage + 1)}
            disabled={page === pageCount}
            aria-label="Next page"
          >
            Next
            <ChevronRight aria-hidden="true" />
          </Button>
        </nav>
      )}
    </section>
  );
}
