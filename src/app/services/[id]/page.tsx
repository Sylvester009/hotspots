import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock3, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import AppointmentPicker from "@/components/appointment-picker";
import { demoServices } from "@/lib/data";
import { TIME_ZONE } from "@/lib/availability";

const formatPrice = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

export function generateStaticParams() {
  return demoServices.map((service) => ({ id: service.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/services/[id]">): Promise<Metadata> {
  const { id } = await params;
  const service = demoServices.find((demoService) => demoService.id === id);

  if (!service) {
    return { title: "Service not found | hotspots" };
  }

  return {
    title: `${service.name} | hotspots`,
    description: service.description,
  };
}

export default async function ServiceDetailsPage({
  params,
}: PageProps<"/services/[id]">) {
  const { id } = await params;
  const service = demoServices.find((demoService) => demoService.id === id);

  if (!service) {
    notFound();
  }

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
              <Image
                src={service.imageUrl}
                alt={`${service.name} offered by ${service.provider}`}
                fill
                loading="eager"
                sizes="(max-width: 1023px) 100vw, 65vw"
                className="object-cover"
              />
              <Badge
                variant="secondary"
                className="absolute left-4 top-4 border border-background/60 bg-background/90 text-secondary-foreground backdrop-blur sm:left-6 sm:top-6"
              >
                {service.category}
              </Badge>
            </div>

            <div className="pt-7 sm:pt-9">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                Service details
              </p>
              <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-[-0.05em] text-foreground sm:text-4xl lg:text-5xl">
                {service.name}
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                {service.description}
              </p>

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
                  <div>
                    <p className="font-semibold text-foreground">
                      {service.provider}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Independent beauty service provider
                    </p>
                  </div>
                </div>
              </section>
            </div>
          </article>

          <aside className="lg:pt-2">
            <Card className="rounded-3xl p-5 sm:p-7">
              <Badge variant="outline">{service.category}</Badge>
              <CardTitle className="mt-4 text-xl">
                {service.name}
              </CardTitle>
              <CardDescription className="mt-2">
                By {service.provider}
              </CardDescription>

              <CardContent className="mt-6 space-y-5 border-t border-border p-0 pt-5">
                <div>
                  <p className="text-sm text-muted-foreground">Price</p>
                  <p className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
                    {formatPrice.format(service.price)}
                  </p>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock3 aria-hidden="true" size={17} />
                  <span>{service.durationMinutes} minutes</span>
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
