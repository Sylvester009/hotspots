import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export default function ServiceNotFound() {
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
        The link may be incorrect, or this service may no longer be listed.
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
