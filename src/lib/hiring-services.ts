import { z } from "zod";
import { customerEmailSchema } from "@/lib/booking";
import { getHiringApiUrl, hiringApiPaths } from "@/lib/api-config";

const maximumPrice = 500_000_000;

export const servicePriceFilterSchema = z
  .object({
    min: z.number().min(0).max(maximumPrice).optional(),
    max: z.number().min(0).max(maximumPrice).optional(),
  })
  .refine(
    ({ min, max }) => min === undefined || max === undefined || min <= max,
    {
      message: "Maximum price must be greater than or equal to minimum price.",
      path: ["max"],
    },
  );

export const listServicesRequestSchema = z.object({
  filters: z.object({
    categoryIds: z.array(z.uuid()),
    price: servicePriceFilterSchema.optional(),
    providerIds: z.array(z.uuid()),
    serviceIds: z.array(z.uuid()),
  }),
  pagination: z.object({
    page: z.number().int().min(1),
    perPage: z.number().int().min(1).max(100),
  }),
});

export const listServiceCategoriesRequestSchema = z.object({
  filters: z.object({
    categoryIds: z.array(z.uuid()),
  }),
  pagination: z.object({
    page: z.number().int().min(1),
    perPage: z.number().int().min(1).max(100),
  }),
});

export const listProvidersRequestSchema = z.object({
  filters: z.object({
    categoryIds: z.array(z.uuid()),
    providerIds: z.array(z.uuid()),
  }),
  pagination: z.object({
    page: z.number().int().min(1),
    perPage: z.number().int().min(1).max(100),
  }),
});

export const hiringServiceSchema = z.object({
  id: z.uuid(),
  imageUrls: z.array(z.url()),
  name: z.string().min(2).max(200),
  price: z.number().min(0).max(maximumPrice),
  provider: z.object({
    id: z.uuid(),
    name: z.string().min(2).max(200),
  }),
  slug: z.string().min(2).max(400),
});

export const hiringServiceCategorySchema = z.object({
  id: z.uuid(),
  imageUrl: z.url(),
  name: z.string().min(2).max(200),
  slug: z.string().min(2).max(400),
});

export const hiringProviderSchema = z.object({
  id: z.uuid(),
  name: z.string().min(2).max(200),
  slug: z.string().min(2).max(400),
});

export const hiringServiceDetailsSchema = z.object({
  category: hiringServiceCategorySchema,
  id: z.uuid(),
  imageUrls: z.array(z.url()),
  name: z.string().min(2).max(200),
  price: z.number().min(0).max(maximumPrice),
  provider: z.object({
    id: z.uuid(),
    name: z.string().min(2).max(200),
  }),
  slug: z.string().min(2).max(400),
});

export const hiringProviderDetailsSchema = z.object({
  availability: z.array(z.record(z.string(), z.unknown())),
  id: z.uuid(),
  name: z.string().min(2).max(200),
  serviceCategories: z.array(hiringServiceCategorySchema),
  slug: z.string().min(2).max(400),
});

const availabilityItemSchema = z.object({
  serviceId: z.uuid(),
  quantity: z.literal(1),
});

export const availabilityCalendarRequestSchema = z.object({
  items: z.array(availabilityItemSchema).length(1),
  month: z.number().int().min(1).max(12),
  year: z.number().int().min(2026).max(9999),
});

export const availabilityCalendarResponseSchema = z.object({
  calendar: z.array(
    z.object({
      date: z.iso.date(),
      status: z.enum(["available", "fully_booked", "closed"]),
    }),
  ),
});

export const availableSlotsRequestSchema = z.object({
  date: z.iso.date(),
  items: z.array(availabilityItemSchema).length(1),
});

const localTimeSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

export const availableSlotsResponseSchema = z.object({
  slots: z.array(
    z.object({
      end: localTimeSchema,
      start: localTimeSchema,
    }),
  ),
});

export const hiringBookingRequestSchema = z.object({
  email: customerEmailSchema,
  idempotencyKey: z.uuid(),
  serviceId: z.uuid(),
  startsAt: z.iso.datetime(),
});

export const hiringBookingResponseSchema = z.object({
  id: z.uuid(),
  providerId: z.uuid(),
  serviceId: z.uuid(),
  startsAt: z.iso.datetime(),
});

const paginationResponseSchema = z.object({
  isFirst: z.boolean(),
  isLast: z.boolean(),
  nextPage: z.string().nullable(),
  page: z.number(),
  perPage: z.number(),
  previousPage: z.string().nullable(),
  total: z.number(),
  totalPages: z.number(),
});

export const listServicesResponseSchema = z.object({
  data: z.array(hiringServiceSchema),
  pagination: paginationResponseSchema,
});

export const listServiceCategoriesResponseSchema = z.object({
  data: z.array(hiringServiceCategorySchema),
  pagination: paginationResponseSchema,
});

export const listProvidersResponseSchema = z.object({
  data: z.array(hiringProviderSchema),
  pagination: paginationResponseSchema,
});

export type ListServicesRequest = z.infer<typeof listServicesRequestSchema>;
export type ListServiceCategoriesRequest = z.infer<
  typeof listServiceCategoriesRequestSchema
>;
export type ListProvidersRequest = z.infer<typeof listProvidersRequestSchema>;
export type HiringService = z.infer<typeof hiringServiceSchema>;
export type HiringServiceDetails = z.infer<typeof hiringServiceDetailsSchema>;
export type HiringProvider = z.infer<typeof hiringProviderSchema>;
export type HiringProviderDetails = z.infer<typeof hiringProviderDetailsSchema>;
export type AvailabilityCalendarRequest = z.infer<
  typeof availabilityCalendarRequestSchema
>;
export type AvailabilityCalendarResponse = z.infer<
  typeof availabilityCalendarResponseSchema
>;
export type AvailableSlotsRequest = z.infer<typeof availableSlotsRequestSchema>;
export type AvailableSlotsResponse = z.infer<
  typeof availableSlotsResponseSchema
>;
export type HiringBookingRequest = z.infer<typeof hiringBookingRequestSchema>;
export type HiringBookingResponse = z.infer<
  typeof hiringBookingResponseSchema
>;
export type HiringServiceCategory = z.infer<
  typeof hiringServiceCategorySchema
>;
export type ListServicesResponse = z.infer<typeof listServicesResponseSchema>;
export type ListServiceCategoriesResponse = z.infer<
  typeof listServiceCategoriesResponseSchema
>;
export type ListProvidersResponse = z.infer<
  typeof listProvidersResponseSchema
>;
export type ServicePriceFilter = z.infer<typeof servicePriceFilterSchema>;

export class HiringApiError extends Error {
  constructor(
    resource: string,
    readonly status: number,
  ) {
    super(`The ${resource} API returned an error (${status}).`);
    this.name = "HiringApiError";
  }
}

async function fetchHiringJson<T>(
  url: string,
  request: RequestInit,
  signal: AbortSignal,
  responseSchema: z.ZodType<T>,
  resource: string,
): Promise<T> {
  const timeoutSignal = AbortSignal.timeout(20_000);
  let response: Response;

  try {
    response = await fetch(url, {
      ...request,
      signal: AbortSignal.any([signal, timeoutSignal]),
    });
  } catch (error) {
    if (timeoutSignal.aborted && !signal.aborted) {
      throw new Error(`The ${resource} request timed out. Please try again.`);
    }
    throw error;
  }

  if (!response.ok) {
    throw new HiringApiError(resource, response.status);
  }

  let responseBody: unknown;
  try {
    responseBody = await response.json();
  } catch {
    if (timeoutSignal.aborted && !signal.aborted) {
      throw new Error(`The ${resource} request timed out. Please try again.`);
    }
    throw new Error(`The ${resource} API returned invalid JSON.`);
  }

  const parsedResponse = responseSchema.safeParse(responseBody);
  if (!parsedResponse.success) {
    throw new Error(
      `The ${resource} API returned an unexpected response format.`,
    );
  }

  return parsedResponse.data;
}

export async function fetchHiringServiceCategories(signal: AbortSignal) {
  const request: ListServiceCategoriesRequest = {
    filters: { categoryIds: [] },
    pagination: { page: 1, perPage: 100 },
  };

  return fetchHiringJson(
    getHiringApiUrl(hiringApiPaths.listCategories),
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    },
    signal,
    listServiceCategoriesResponseSchema,
    "category",
  );
}

export async function fetchHiringProviders(signal: AbortSignal) {
  const request: ListProvidersRequest = {
    filters: { categoryIds: [], providerIds: [] },
    pagination: { page: 1, perPage: 100 },
  };

  return fetchHiringJson(
    getHiringApiUrl(hiringApiPaths.listProviders),
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    },
    signal,
    listProvidersResponseSchema,
    "provider",
  );
}

export async function fetchHiringServiceDetails(
  id: string,
  signal: AbortSignal,
) {
  const service = await fetchHiringJson(
    getHiringApiUrl(hiringApiPaths.service(id)),
    {
      method: "GET",
      headers: { Accept: "application/json" },
    },
    signal,
    hiringServiceDetailsSchema,
    "service details",
  );

  if (service.id.toLowerCase() !== id.toLowerCase()) {
    throw new Error("The service details API returned a different service.");
  }

  return service;
}

export async function fetchHiringProviderDetails(
  id: string,
  signal: AbortSignal,
) {
  const provider = await fetchHiringJson(
    getHiringApiUrl(hiringApiPaths.provider(id)),
    {
      method: "GET",
      headers: { Accept: "application/json" },
    },
    signal,
    hiringProviderDetailsSchema,
    "provider details",
  );

  if (provider.id.toLowerCase() !== id.toLowerCase()) {
    throw new Error("The provider details API returned a different provider.");
  }

  return provider;
}

export async function fetchHiringServices(
  request: ListServicesRequest,
  signal: AbortSignal,
) {
  return fetchHiringJson(
    getHiringApiUrl(hiringApiPaths.listServices),
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    },
    signal,
    listServicesResponseSchema,
    "service",
  );
}

export async function fetchHiringAvailabilityCalendar(
  providerId: string,
  request: AvailabilityCalendarRequest,
  signal: AbortSignal,
) {
  const parsedRequest = availabilityCalendarRequestSchema.parse(request);
  return fetchHiringJson(
    getHiringApiUrl(hiringApiPaths.availabilityCalendar(providerId)),
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(parsedRequest),
    },
    signal,
    availabilityCalendarResponseSchema,
    "availability calendar",
  );
}

export async function fetchHiringAvailableSlots(
  providerId: string,
  request: AvailableSlotsRequest,
  signal: AbortSignal,
) {
  const parsedRequest = availableSlotsRequestSchema.parse(request);
  return fetchHiringJson(
    getHiringApiUrl(hiringApiPaths.availableSlots(providerId)),
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(parsedRequest),
    },
    signal,
    availableSlotsResponseSchema,
    "available slots",
  );
}

export async function createHiringBooking(
  providerId: string,
  request: HiringBookingRequest,
  signal: AbortSignal,
) {
  const parsedProviderId = z.uuid().parse(providerId);
  const parsedRequest = hiringBookingRequestSchema.parse(request);
  return fetchHiringJson(
    getHiringApiUrl(hiringApiPaths.bookings(parsedProviderId)),
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(parsedRequest),
    },
    signal,
    hiringBookingResponseSchema,
    "booking",
  );
}
