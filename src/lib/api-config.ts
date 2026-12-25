const hiringApiPrefix = "/api/v1/fe/hiring";

export const hiringApiPaths = {
  listServices: "services/list",
  service: (id: string) => `services/${encodeURIComponent(id)}`,
  listCategories: "service-categories/list",
  listProviders: "providers/list",
  provider: (id: string) => `providers/${encodeURIComponent(id)}`,
  availabilityCalendar: (providerId: string) =>
    `providers/${encodeURIComponent(providerId)}/availability-calendar`,
  availableSlots: (providerId: string) =>
    `providers/${encodeURIComponent(providerId)}/available-slots`,
  bookings: (providerId: string) =>
    `providers/${encodeURIComponent(providerId)}/bookings`,
} as const;

export function getHiringApiUrl(path: string): string {
  const configuredOrigin = process.env.NEXT_PUBLIC_HIRING_API_ORIGIN;

  if (!configuredOrigin) {
    throw new Error(
      "Set NEXT_PUBLIC_HIRING_API_ORIGIN before making hiring API requests.",
    );
  }

  let origin: URL;

  try {
    origin = new URL(configuredOrigin);
  } catch {
    throw new Error("NEXT_PUBLIC_HIRING_API_ORIGIN must be a valid URL.");
  }

  if (origin.protocol !== "https:" && origin.protocol !== "http:") {
    throw new Error(
      "NEXT_PUBLIC_HIRING_API_ORIGIN must use the HTTP or HTTPS protocol.",
    );
  }

  return new URL(
    `${hiringApiPrefix}/${path.replace(/^\/+/, "")}`,
    origin.origin,
  ).toString();
}
