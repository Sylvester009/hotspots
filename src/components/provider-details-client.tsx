"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, UserRound } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  fetchHiringProviderDetails,
  HiringApiError,
  type HiringProviderDetails,
} from "@/lib/hiring-services";

type ProviderLoadState =
  | {
      key: string;
      status: "success";
      provider: HiringProviderDetails;
    }
  | {
      key: string;
      status: "not-found";
    }
  | {
      key: string;
      status: "error";
      error: Error;
    };

function ProviderDetailsLoadingState() {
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
            <Card key={index} aria-hidden="true" className="overflow-hidden">
              <Skeleton className="aspect-[4/3] rounded-none" />
              <CardContent className="p-5">
                <Skeleton className="h-6 w-2/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </main>
  );
}

export default function ProviderDetailsClient({ id }: { id: string }) {
  const [retryCount, setRetryCount] = useState(0);
  const [loadState, setLoadState] = useState<ProviderLoadState | null>(null);
  const requestKey = `${id}:${retryCount}`;

  useEffect(() => {
    const controller = new AbortController();
    let isCancelled = false;

    void fetchHiringProviderDetails(id, controller.signal).then(
      (provider) => {
        if (!isCancelled) {
          setLoadState({ key: requestKey, status: "success", provider });
        }
      },
      (error: unknown) => {
        if (!isCancelled && !controller.signal.aborted) {
          setLoadState(
            error instanceof HiringApiError && error.status === 404
              ? { key: requestKey, status: "not-found" }
              : {
                  key: requestKey,
                  status: "error",
                  error:
                    error instanceof Error
                      ? error
                      : new Error(
                          "Unable to load this provider. Please try again.",
                        ),
                },
          );
        }
      },
    );

    return () => {
      isCancelled = true;
      controller.abort();
    };
  }, [id, requestKey]);

  const currentLoadState = loadState?.key === requestKey ? loadState : null;

  if (!currentLoadState) {
    return <ProviderDetailsLoadingState />;
  }

  if (currentLoadState.status === "not-found") {
    return (
      <main
        id="main"
        className="page-container flex flex-1 flex-col items-center justify-center py-20 text-center"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          Provider unavailable
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.05em] text-foreground">
          We couldn&apos;t find that provider
        </h1>
        <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
          The link may be incorrect, or this provider may no longer be listed.
        </p>
        <Link
          href="/#service-list"
          className={buttonVariants({
            variant: "outline",
            className: "mt-6 rounded-full",
          })}
        >
          <ArrowLeft aria-hidden="true" size={16} />
          Browse services
        </Link>
      </main>
    );
  }

  if (currentLoadState.status === "error") {
    return (
      <main
        id="main"
        className="page-container flex flex-1 items-center justify-center py-16"
      >
        <Card role="alert" className="w-full max-w-lg p-6 text-center sm:p-8">
          <CardTitle className="text-xl">
            We couldn&apos;t load this provider
          </CardTitle>
          <CardContent className="p-0 pt-3">
           
            <Button
              type="button"
              onClick={() => setRetryCount((count) => count + 1)}
              className="mt-6"
            >
              Try again
            </Button>
            <Link
              href="/#service-list"
              className={buttonVariants({
                variant: "outline",
                className: "ml-3 mt-6",
              })}
            >
              Browse services
            </Link>
          </CardContent>
        </Card>
      </main>
    );
  }

  const { provider } = currentLoadState;
  const hasAvailabilityDetails = provider.availability.some(
    (entry) => Object.keys(entry).length > 0,
  );

  return (
    <main id="main" className="pb-16 sm:pb-24">
      <div className="page-container pt-8 sm:pt-10">
        <Link
          href="/#service-list"
          className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          <ArrowLeft aria-hidden="true" size={16} />
          All services
        </Link>

        <header className="mt-8 flex items-center gap-4 sm:mt-10">
          <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-secondary text-secondary-foreground">
            <UserRound aria-hidden="true" size={28} />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              Provider profile
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-[-0.05em] text-foreground sm:text-4xl">
              {provider.name}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {provider.slug}
            </p>
          </div>
        </header>

        <section aria-labelledby="provider-categories-heading" className="mt-12">
          <div className="mb-5">
            <h2
              id="provider-categories-heading"
              className="text-2xl font-semibold tracking-[-0.04em] text-foreground"
            >
              Service categories
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Categories offered by {provider.name}.
            </p>
          </div>
          {provider.serviceCategories.length > 0 ? (
            <ul className="grid list-none gap-5 p-0 sm:grid-cols-2 lg:grid-cols-3">
              {provider.serviceCategories.map((category, index) => (
                <li key={category.id}>
                  <Card className="h-full overflow-hidden rounded-3xl border-border/80 bg-card shadow-sm">
                    <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                      <Image
                        src={category.imageUrl}
                        alt=""
                        fill
                        unoptimized
                        loading={index === 0 ? "eager" : "lazy"}
                        sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                        className="object-cover"
                      />
                    </div>
                    <CardContent className="p-5">
                      <CardTitle className="text-lg pt-7">{category.name}</CardTitle>
                    </CardContent>
                  </Card>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-2xl border border-dashed border-border bg-card/60 px-5 py-8 text-sm text-muted-foreground">
              No service categories are listed for this provider yet.
            </p>
          )}
        </section>

       
      </div>
    </main>
  );
}
