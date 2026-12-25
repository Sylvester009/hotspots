import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import ProviderDetailsClient from "@/components/provider-details-client";

export const metadata: Metadata = {
  title: "Provider profile | hotspots",
  description: "View provider information and service categories.",
};

export default async function ProviderDetailsPage({
  params,
}: PageProps<"/providers/[id]">) {
  const { id } = await params;

  if (!z.uuid().safeParse(id).success) {
    notFound();
  }

  return <ProviderDetailsClient id={id} />;
}
