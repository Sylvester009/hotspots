"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ImageOff, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  fetchHiringServiceCategories,
  fetchHiringServices,
  servicePriceFilterSchema,
  type HiringService,
  type HiringServiceCategory,
  type ListServicesResponse,
  type ServicePriceFilter,
} from "@/lib/hiring-services";

const PAGE_SIZE = 6;
type PriceFilter = ServicePriceFilter;

type ServiceLoadState =
  | {
      key: string;
      status: "success";
      data: ListServicesResponse;
    }
  | {
      key: string;
      status: "error";
      error: Error;
    };

type CategoryLoadState =
  | {
      status: "success";
      data: HiringServiceCategory[];
    }
  | {
      status: "error";
      error: Error;
    };

const formatPrice = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

function ServiceImage({ service }: { service: HiringService }) {
  const imageUrl = service.imageUrls[0];

  if (!imageUrl) {
    return (
      <div
        role="img"
        aria-label={`No image available for ${service.name}`}
        className="grid aspect-[4/3] place-items-center bg-muted text-muted-foreground"
      >
        <ImageOff aria-hidden="true" size={28} />
      </div>
    );
  }

  return (
    <div className="relative aspect-[4/3] overflow-hidden bg-muted">
      <Image
        src={imageUrl}
        alt={`${service.name} offered by ${service.provider.name}`}
        fill
        unoptimized
        sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
        className="object-cover"
      />
    </div>
  );
}

function ServiceLoadingState() {
  return (
    <div aria-label="Loading services" aria-busy="true">
      <p role="status" className="sr-only">
        Loading services
      </p>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
        {Array.from({ length: PAGE_SIZE }, (_, index) => (
          <Card
            key={index}
            aria-hidden="true"
            className="overflow-hidden rounded-3xl"
          >
            <Skeleton className="aspect-[4/3] rounded-none" />
            <CardContent className="space-y-4 p-5 sm:p-6">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-5 w-1/3" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default function ServiceCatalog() {
  const [categoryFilter, setCategoryFilter] = useState("");
  const [appliedCategoryId, setAppliedCategoryId] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [appliedPrice, setAppliedPrice] = useState<PriceFilter>({});
  const [filterError, setFilterError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [categoryRetryCount, setCategoryRetryCount] = useState(0);
  const [categoryLoadState, setCategoryLoadState] =
    useState<CategoryLoadState | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [loadState, setLoadState] = useState<ServiceLoadState | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    let isCancelled = false;

    void fetchHiringServiceCategories(controller.signal).then(
      (response) => {
        if (!isCancelled) {
          setCategoryLoadState({ status: "success", data: response.data });
        }
      },
      (error: unknown) => {
        if (!isCancelled && !controller.signal.aborted) {
          setCategoryLoadState({
            status: "error",
            error:
              error instanceof Error
                ? error
                : new Error("Unable to load categories. Please try again."),
          });
        }
      },
    );

    return () => {
      isCancelled = true;
      controller.abort();
    };
  }, [categoryRetryCount]);

  const requestBody = useMemo(() => {
    const hasPriceFilter =
      appliedPrice.min !== undefined || appliedPrice.max !== undefined;

    return {
      filters: {
        categoryIds: appliedCategoryId ? [appliedCategoryId] : [],
        ...(hasPriceFilter ? { price: appliedPrice } : {}),
        providerIds: [],
        serviceIds: [],
      },
      pagination: { page, perPage: PAGE_SIZE },
    };
  }, [appliedCategoryId, appliedPrice, page]);

  const requestKey = `${JSON.stringify(requestBody)}:${retryCount}`;

  useEffect(() => {
    const controller = new AbortController();
    let isCancelled = false;

    void fetchHiringServices(requestBody, controller.signal).then(
      (data) => {
        if (!isCancelled) {
          setLoadState({ key: requestKey, status: "success", data });
        }
      },
      (error: unknown) => {
        if (!isCancelled && !controller.signal.aborted) {
          setLoadState({
            key: requestKey,
            status: "error",
            error:
              error instanceof Error
                ? error
                : new Error("Unable to load services. Please try again."),
          });
        }
      },
    );

    return () => {
      isCancelled = true;
      controller.abort();
    };
  }, [requestBody, requestKey]);

  const currentLoadState = loadState?.key === requestKey ? loadState : null;
  const servicePage =
    currentLoadState?.status === "success" ? currentLoadState.data : undefined;
  const error =
    currentLoadState?.status === "error" ? currentLoadState.error : null;
  const isError = error !== null;
  const isPending = currentLoadState === null;
  const isFetching = isPending;

  const categories =
    categoryLoadState?.status === "success" ? categoryLoadState.data : [];
  const categoryError =
    categoryLoadState?.status === "error" ? categoryLoadState.error : null;
  const isCategoriesPending = categoryLoadState === null;
  const hasActiveFilters =
    appliedCategoryId !== "" ||
    appliedPrice.min !== undefined ||
    appliedPrice.max !== undefined;

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const priceFilter = servicePriceFilterSchema.safeParse({
      min: minPrice === "" ? undefined : Number(minPrice),
      max: maxPrice === "" ? undefined : Number(maxPrice),
    });

    if (!priceFilter.success) {
      setFilterError(
        priceFilter.error.issues[0]?.message ?? "Enter a valid price range.",
      );
      return;
    }

    setFilterError(null);
    setAppliedCategoryId(categoryFilter);
    setAppliedPrice(priceFilter.data);
    setPage(1);
  }

  function clearFilters() {
    setCategoryFilter("");
    setAppliedCategoryId("");
    setMinPrice("");
    setMaxPrice("");
    setAppliedPrice({});
    setFilterError(null);
    setPage(1);
  }

  const results = servicePage?.data ?? [];
  const pagination = servicePage?.pagination;
  const firstResult =
    pagination && pagination.total > 0
      ? (pagination.page - 1) * pagination.perPage + 1
      : 0;
  const lastResult = pagination
    ? Math.min(pagination.page * pagination.perPage, pagination.total)
    : 0;

  return (
    <section
      id="service-list"
      aria-labelledby="service-list-heading"
      aria-busy={isFetching}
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
        {pagination && (
          <p role="status" className="text-sm text-muted-foreground">
            Showing {firstResult}–{lastResult} of {pagination.total}{" "}
            {pagination.total === 1 ? "service" : "services"}
          </p>
        )}
      </div>

      <form
        onSubmit={applyFilters}
        className="mb-7 grid gap-4 rounded-2xl border border-border bg-card p-4 sm:mb-8 sm:grid-cols-2 sm:items-end sm:p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto_auto]"
      >
        <fieldset className="grid gap-1.5">
          <label
            htmlFor="service-category"
            className="text-sm font-medium text-foreground"
          >
            Category
          </label>
          <select
            id="service-category"
            value={categoryFilter}
            disabled={
              isCategoriesPending ||
              categoryError !== null ||
              categories.length === 0
            }
            aria-describedby={
              categoryError ? "service-category-error" : undefined
            }
            onChange={(event) => setCategoryFilter(event.target.value)}
            className="min-h-11 w-full min-w-0 rounded-xl border border-input bg-background px-3 py-2 text-base text-foreground shadow-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
          >
            <option value="">
              {isCategoriesPending
                ? "Loading categories…"
                : categories.length === 0 && !categoryError
                  ? "No categories available"
                  : "All categories"}
            </option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          {categoryError && (
            <div id="service-category-error" className="space-y-2">
              <Button
                type="button"
                variant="outline"
                className="min-h-9 px-3 py-1 text-xs"
                onClick={() => {
                  setCategoryLoadState(null);
                  setCategoryRetryCount((count) => count + 1);
                }}
              >
                Retry categories
              </Button>
            </div>
          )}
        </fieldset>

        <fieldset className="grid gap-2 sm:col-span-2 lg:col-span-1">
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
                max="500000000"
                step="500"
                inputMode="numeric"
                placeholder="Any"
                value={minPrice}
                aria-invalid={Boolean(filterError)}
                aria-describedby={
                  filterError ? "service-price-error" : undefined
                }
                onChange={(event) => {
                  setMinPrice(event.target.value);
                  setFilterError(null);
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
                max="500000000"
                step="500"
                inputMode="numeric"
                placeholder="Any"
                value={maxPrice}
                aria-invalid={Boolean(filterError)}
                aria-describedby={
                  filterError ? "service-price-error" : undefined
                }
                onChange={(event) => {
                  setMaxPrice(event.target.value);
                  setFilterError(null);
                }}
              />
            </div>
          </div>
          {filterError && (
            <p
              id="service-price-error"
              role="alert"
              className="text-sm text-destructive"
            >
              {filterError}
            </p>
          )}
        </fieldset>

        <Button type="submit" className="w-full sm:w-auto">
          Apply filters
        </Button>
        {hasActiveFilters && (
          <Button
            type="button"
            variant="outline"
            onClick={clearFilters}
            className="w-full sm:w-auto"
          >
            Clear filters
          </Button>
        )}
      </form>

      {isPending ? (
        <ServiceLoadingState />
      ) : isError ? (
        <div
          role="alert"
          className="rounded-2xl border border-destructive/30 bg-destructive/5 px-5 py-12 text-center"
        >
          <h3 className="text-lg font-semibold text-foreground">
            Services couldn’t be loaded
          </h3>
          <p className="mt-0 text-sm text-muted-foreground">
            {error instanceof Error
              ? ""
              : "Please check your connection and try again."}
          </p>
          <Button
            type="button"
            onClick={() => setRetryCount((currentCount) => currentCount + 1)}
            className="mt-5"
          >
            Try again
          </Button>
        </div>
      ) : results.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {results.map((service) => (
            <Link
              key={service.id}
              href={`/services/${service.id}`}
              aria-label={`View details for ${service.name}`}
              className="group block h-full rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            >
              <Card className="h-full overflow-hidden rounded-3xl border-border/80 bg-card shadow-sm transition-shadow group-hover:shadow-md">
                <ServiceImage service={service} />
                <CardContent className="p-5 sm:p-6">
                  <Badge variant="secondary">Service</Badge>
                  <CardTitle className="mt-3 text-lg leading-snug">
                    {service.name}
                  </CardTitle>
                  <CardDescription className="mt-2">
                    Offered by {service.provider.name}
                  </CardDescription>

                  <div className="mt-5 flex items-center gap-2 text-sm text-muted-foreground">
                    <UserRound aria-hidden="true" size={16} />
                    <span className="truncate">{service.provider.name}</span>
                  </div>

                  <div className="mt-5 border-t border-border pt-4">
                    <p className="text-xs text-muted-foreground">Price</p>
                    <p className="mt-1 text-base font-semibold text-foreground">
                      {formatPrice.format(service.price)}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-card/60 px-5 py-12 text-center">
          <h3 className="text-lg font-semibold text-foreground">
            {hasActiveFilters
              ? "No services match these filters"
              : "No services available yet"}
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">
            {hasActiveFilters
              ? "Try another category or price range, or clear your filters."
              : "Please check back later."}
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

      {pagination && pagination.totalPages > 1 && (
        <nav
          aria-label="Service results pagination"
          className="mt-8 flex items-center justify-center gap-4"
        >
          <Button
            type="button"
            variant="outline"
            onClick={() => setPage(pagination.page - 1)}
            disabled={pagination.isFirst || isFetching}
            aria-label="Previous page"
          >
            <ChevronLeft aria-hidden="true" />
            Previous
          </Button>
          <p
            aria-live="polite"
            className="min-w-24 text-center text-sm text-muted-foreground"
          >
            Page {pagination.page} of {pagination.totalPages}
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={() => setPage(pagination.page + 1)}
            disabled={pagination.isLast || isFetching}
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
