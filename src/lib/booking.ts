import { z } from "zod";

export const customerEmailSchema = z
  .string()
  .trim()
  .max(254, "Email address must be 254 characters or fewer.")
  .email("Enter a valid email address.");

export const BookingRequestSchema = z.object({
  serviceId: z.string().min(1),
  email: customerEmailSchema,
  startsAt: z.iso.datetime(),
});

export const BookingSchema = z.object({
  id: z.uuid(),
  serviceId: z.string(),
  serviceName: z.string(),
  provider: z.string(),
  email: customerEmailSchema,
  startsAt: z.iso.datetime(),
  timeZone: z.string(),
  price: z.number().int().nonnegative(),
  createdAt: z.iso.datetime(),
});

export const BookingResponseSchema = z.object({
  booking: BookingSchema,
  replayed: z.boolean(),
});

export const BookingErrorSchema = z.object({
  code: z.string(),
  message: z.string(),
});

export type BookingRequest = z.infer<typeof BookingRequestSchema>;
export type Booking = z.infer<typeof BookingSchema>;
