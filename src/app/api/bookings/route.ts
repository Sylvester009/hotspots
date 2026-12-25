import {
  BookingRequestSchema,
  type Booking,
} from "@/lib/booking";
import { demoServices } from "@/lib/data";
import { TIME_ZONE, getAvailability } from "@/lib/availability";
import { z } from "zod";

type StoredBooking = {
  fingerprint: string;
  booking: Booking;
};

type BookingStore = {
  byIdempotencyKey: Map<string, StoredBooking>;
  byProviderSlot: Map<string, string>;
  simulatedResponseLosses: Set<string>;
};

const globalForBookings = globalThis as typeof globalThis & {
  __hotspotsBookingStore?: BookingStore;
};

const bookingStore =
  (globalForBookings.__hotspotsBookingStore ??= {
    byIdempotencyKey: new Map(),
    byProviderSlot: new Map(),
    simulatedResponseLosses: new Set(),
  });
const idempotencyKeySchema = z.uuid();

function errorResponse(status: number, code: string, message: string) {
  return Response.json({ code, message }, { status });
}

export async function POST(request: Request) {
  const idempotencyKey = request.headers.get("idempotency-key");
  if (!idempotencyKey || !idempotencyKeySchema.safeParse(idempotencyKey).success) {
    return errorResponse(
      400,
      "INVALID_IDEMPOTENCY_KEY",
      "A valid idempotency key is required.",
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse(400, "INVALID_REQUEST", "The request body must be valid JSON.");
  }

  const parsedRequest = BookingRequestSchema.safeParse(body);
  if (!parsedRequest.success) {
    return errorResponse(
      400,
      "INVALID_REQUEST",
      parsedRequest.error.issues[0]?.message ?? "The booking details are invalid.",
    );
  }

  const bookingRequest = parsedRequest.data;
  const fingerprint = JSON.stringify(bookingRequest);
  const previousBooking = bookingStore.byIdempotencyKey.get(idempotencyKey);

  if (previousBooking) {
    if (previousBooking.fingerprint !== fingerprint) {
      return errorResponse(
        409,
        "IDEMPOTENCY_KEY_REUSED",
        "This idempotency key was already used for different booking details.",
      );
    }

    return Response.json({ booking: previousBooking.booking, replayed: true });
  }

  const service = demoServices.find(
    (Service) => Service.id === bookingRequest.serviceId,
  );
  if (!service) {
    return errorResponse(404, "SERVICE_NOT_FOUND", "This service is no longer available.");
  }

  const hasAvailability = getAvailability(TIME_ZONE).some((day) =>
    day.slots.some((slot) => slot.startsAt === bookingRequest.startsAt),
  );
  if (!hasAvailability) {
    return errorResponse(
      409,
      "SLOT_UNAVAILABLE",
      "That appointment time is no longer available. Choose another time.",
    );
  }

  const providerSlotKey = `${service.provider}:${bookingRequest.startsAt}`;
  if (bookingStore.byProviderSlot.has(providerSlotKey)) {
    return errorResponse(
      409,
      "SLOT_UNAVAILABLE",
      "That appointment time was just booked. Choose another time.",
    );
  }

  const booking: Booking = {
    id: crypto.randomUUID(),
    serviceId: service.id,
    serviceName: service.name,
    provider: service.provider,
    email: bookingRequest.email,
    startsAt: bookingRequest.startsAt,
    timeZone: TIME_ZONE,
    price: service.price,
    createdAt: new Date().toISOString(),
  };

  bookingStore.byIdempotencyKey.set(idempotencyKey, {
    fingerprint,
    booking,
  });
  bookingStore.byProviderSlot.set(providerSlotKey, booking.id);

  const shouldSimulateResponseLoss =
    process.env.NODE_ENV !== "production" &&
    request.headers.get("x--response-loss") === "after-commit" &&
    !bookingStore.simulatedResponseLosses.has(idempotencyKey);

  if (shouldSimulateResponseLoss) {
    bookingStore.simulatedResponseLosses.add(idempotencyKey);
    return errorResponse(
      503,
      "OUTCOME_UNKNOWN",
      "The  saved your booking but simulated a lost response.",
    );
  }

  return Response.json({ booking, replayed: false }, { status: 201 });
}
