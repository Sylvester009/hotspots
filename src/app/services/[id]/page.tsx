import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import ServiceDetailsClient from "@/components/service-details-client";

export const metadata: Metadata = {
  title: "Service details | hotspots",
  description: "View service information and booking options.",
};

export default async function ServiceDetailsPage({
  params,
}: PageProps<"/services/[id]">) {
  const { id } = await params;

  if (!z.uuid().safeParse(id).success) {
    notFound();
  }

  return <ServiceDetailsClient id={id} />;
}
