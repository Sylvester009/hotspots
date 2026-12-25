"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ImageOff,
  UserRound,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import AppointmentPicker from "@/components/appointment-picker";
import { TIME_ZONE } from "@/lib/availability";
import {
  fetchHiringServiceDetails,
  HiringApiError,
  type HiringServiceDetails,
} from "@/lib/hiring-services";

type DetailLoadState =
  | {
      key: string;
      status: "success";
      service: HiringServiceDetails;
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

const formatPrice = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

function ServiceDetailsLoadingState() {
  return (
    <main id="main" aria-busy="true" className="pb-16 sm:pb-24">
      <p role="status" className="sr-only">
        Loading service details
      </p>
      <div className="page-container pt-8 sm:pt-10">
        <Skeleton aria-hidden="true" className="h-6 w-32" />
        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(18rem,0.65fr)] lg:gap-12">
          <div>
            <Skeleton className="aspect-[4/3] w-full rounded-3xl" />
            <Skeleton className="mt-8 h-4 w-28" />
            <Skeleton className="mt-4 h-10 w-2/3" />
            <Skeleton className="mt-8 h-20 w-full max-w-2xl" />
          </div>
          <div className="rounded-3xl border border-border bg-card p-5 sm:p-7">
            <Skeleton className="h-6 w-24" />
            <Skeleton className="mt-5 h-7 w-2/3" />
            <Skeleton className="mt-3 h-5 w-1/2" />
            <Skeleton className="mt-8 h-8 w-1/2" />
            <Skeleton className="mt-7 h-12 w-full rounded-full" />
          </div>
        </div>
      </div>
    </main>
  );
}

export default function ServiceDetailsClient({ id }: { id: string }) {
  const [retryCount, setRetryCount] = useState(0);
  const [loadState, setLoadState] = useState<DetailLoadState | null>(null);
  const requestKey = `${id}:${retryCount}`;

  useEffect(() => {
    const controller = new AbortController();
    let isCancelled = false;

    void fetchHiringServiceDetails(id, controller.signal).then(
      (service) => {
        if (!isCancelled) {
          setLoadState({ key: requestKey, status: "success", service });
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
                          "Unable to load this service. Please try again.",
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

  const currentLoadState =
    loadState?.key === requestKey ? loadState : null;

  if (!currentLoadState) {
    return <ServiceDetailsLoadingState />;
  }

  if (currentLoadState.status === "not-found") {
    return (
      <main
        id="main"
        className="page-container flex flex-1 flex-col items-center justify-center py-20 text-center"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          Service unavailable
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.05em] text-foreground">
          We couldn&apos;t find that service
        </h1>
        <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
          The service may no longer be listed. Browse the catalog to find
          another option.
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
            We couldn&apos;t load this service
          </CardTitle>
          <CardContent className="p-0 pt-3">
            <p className="text-sm leading-6 text-muted-foreground">
              {currentLoadState.error.message}
            </p>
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

  const { service } = currentLoadState;
  const imageUrl = service.imageUrls[0];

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

        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(18rem,0.65fr)] lg:gap-12">
          <article>
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-muted">
              {imageUrl ? (
                <Image
                  src={imageUrl}
                  alt={`${service.name} offered by ${service.provider.name}`}
                  fill
                  unoptimized
                  loading="eager"
                  sizes="(max-width: 1023px) 100vw, 65vw"
                  className="object-cover"
                />
              ) : (
                <div
                  role="img"
                  aria-label={`No image available for ${service.name}`}
                  className="grid size-full place-items-center text-muted-foreground"
                >
                  <ImageOff aria-hidden="true" size={32} />
                </div>
              )}
              <Badge
                variant="secondary"
                className="absolute left-4 top-4 border border-background/60 bg-background/90 text-secondary-foreground backdrop-blur sm:left-6 sm:top-6"
              >
                {service.category.name}
              </Badge>
            </div>

            <div className="pt-7 sm:pt-9">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                Service details
              </p>
              <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-[-0.05em] text-foreground sm:text-4xl lg:text-5xl">
                {service.name}
              </h1>

              <section
                aria-labelledby="provider-heading"
                className="mt-8 border-t border-border pt-6"
              >
                <h2
                  id="provider-heading"
                  className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground"
                >
                  Provided by
                </h2>
                <div className="mt-4 flex items-center gap-3">
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-secondary text-secondary-foreground">
                    <UserRound aria-hidden="true" size={21} />
                  </span>
                  <Link
                    href={`/providers/${service.provider.id}`}
                    aria-label={`View ${service.provider.name}'s provider profile`}
                    className="font-semibold text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                  >
                    {service.provider.name}
                  </Link>
                </div>
              </section>
            </div>
          </article>

          <aside className="lg:pt-2">
            <Card className="rounded-3xl p-5 sm:p-7">
              <Badge variant="outline">{service.category.name}</Badge>
              <CardTitle className="mt-4 text-xl">{service.name}</CardTitle>
              <CardDescription className="mt-2">
                By {service.provider.name}
              </CardDescription>

              <CardContent className="mt-6 space-y-5 border-t border-border p-0 pt-5">
                <div>
                  <p className="text-sm text-muted-foreground">Price</p>
                  <p className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
                    {formatPrice.format(service.price)}
                  </p>
                </div>
                <Link
                  href="#appointment-booking"
                  className={buttonVariants({
                    size: "lg",
                    className: "w-full rounded-full",
                  })}
                >
                  Book an appointment
                  <ArrowRight aria-hidden="true" size={16} />
                </Link>
                <p className="text-center text-xs leading-5 text-muted-foreground">
                  Booking details are shown below.
                </p>
              </CardContent>
            </Card>
          </aside>
        </div>
      </div>

      <section
        id="appointment-booking"
        aria-labelledby="appointment-booking-heading"
        className="mt-14 border-y border-border bg-secondary/35 py-12 sm:mt-20 sm:py-16"
      >
        <div className="page-container">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              Your next step
            </p>
            <h2
              id="appointment-booking-heading"
              className="mt-3 text-2xl font-semibold tracking-[-0.04em] text-foreground sm:text-3xl"
            >
              Choose your appointment
            </h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
              Select an available date and time for {service.name}.
            </p>
          </div>
          <AppointmentPicker service={service} timeZone={TIME_ZONE} />
        </div>
      </section>
    </main>
  );
}
