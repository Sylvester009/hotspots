"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, LoaderCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  customerEmailSchema,
  BookingErrorSchema,
  BookingRequestSchema,
  BookingResponseSchema,
  type Booking,
  type BookingRequest,
} from "@/lib/booking";
import type { HiringServiceDetails } from "@/lib/hiring-services";
import {
  formatDate,
  getAvailability,
  type AvailabilityDay,
} from "@/lib/availability";
import { formatInTimeZone } from "date-fns-tz";

const bookingFormSchema = z.object({ email: customerEmailSchema });
type BookingFormValues = z.infer<typeof bookingFormSchema>;

type BookingAttempt = {
  fingerprint: string;
  idempotencyKey: string;
  payload: BookingRequest;
  simulateResponseLoss: boolean;
};

type BookingStatus =
  | "idle"
  | "submitting"
  | "uncertain"
  | "conflict"
  | "error"
  | "confirmed";

const priceFormatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

export default function AppointmentPicker({
  service,
  timeZone,
}: {
  service: Pick<HiringServiceDetails, "id" | "price">;
  timeZone: string;
}) {
  const [availability, setAvailability] = useState<AvailabilityDay[]>([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [bookingStatus, setBookingStatus] = useState<BookingStatus>("idle");
  const [bookingMessage, setBookingMessage] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(
    null,
  );
  const [simulateResponseLoss, setSimulateResponseLoss] = useState(false);
  const pendingAttemptRef = useRef<BookingAttempt | null>(null);
  const confirmationHeadingRef = useRef<HTMLHeadingElement>(null);
  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: { email: "" },
  });
  const emailRegistration = form.register("email");

  const selectedDay = availability.find((day) => day.date === selectedDate);
  const suggestedDates = availability
    .filter((day) => day.date !== selectedDate && day.slots.length > 0)
    .slice(0, 3);
  const timeZoneOffset = formatInTimeZone(new Date(), timeZone, "zzz");
  const isBookingLocked =
    bookingStatus === "submitting" || bookingStatus === "uncertain";

  useEffect(() => {
    if (confirmedBooking) {
      confirmationHeadingRef.current?.focus();
    }
  }, [confirmedBooking]);

  function clearBookingFeedback() {
    if (bookingStatus !== "uncertain") {
      setBookingStatus("idle");
      setBookingMessage(null);
    }
  }

  function chooseDate(date: string) {
    if (isBookingLocked) {
      return;
    }
    if (availability.length === 0) {
      setAvailability(getAvailability(timeZone));
    }
    setSelectedDate(date);
    setSelectedSlot(null);
    pendingAttemptRef.current = null;
    clearBookingFeedback();
  }

  function showNextAvailableDate() {
    if (isBookingLocked) {
      return;
    }
    const Days = getAvailability(timeZone);
    const nextAvailableDay = Days.find((day) => day.slots.length > 0);

    setAvailability(Days);
    setSelectedDate(nextAvailableDay?.date ?? "");
    setSelectedSlot(null);
    pendingAttemptRef.current = null;
    clearBookingFeedback();
  }

  function chooseSlot(startsAt: string) {
    if (isBookingLocked) {
      return;
    }
    setSelectedSlot(startsAt);
    pendingAttemptRef.current = null;
    clearBookingFeedback();
  }

  function handleSlotConflict(startsAt: string) {
    const conflictedDate = formatInTimeZone(startsAt, timeZone, "yyyy-MM-dd");
    setAvailability((currentAvailability) =>
      currentAvailability.map((day) => {
        if (day.date !== conflictedDate) {
          return day;
        }
        const remainingSlots = day.slots.filter(
          (slot) => slot.startsAt !== startsAt,
        );
        return {
          ...day,
          slots: remainingSlots,
          status: remainingSlots.length > 0 ? "available" : "fully-booked",
        };
      }),
    );
    setSelectedSlot(null);
    pendingAttemptRef.current = null;
    setBookingStatus("conflict");
    setBookingMessage(
      "That time was just booked. Choose another available time or date; your email is still here.",
    );
  }

  async function sendBookingAttempt(attempt: BookingAttempt) {
    setBookingStatus("submitting");
    setBookingMessage("Submitting your booking securely...");

    try {
      const response = await fetch("/api//bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": attempt.idempotencyKey,
          ...(attempt.simulateResponseLoss
            ? { "X--Response-Loss": "after-commit" }
            : {}),
        },
        body: JSON.stringify(attempt.payload),
      });

      let responseBody: unknown;
      try {
        responseBody = await response.json();
      } catch {
        setBookingStatus("uncertain");
        setBookingMessage(
          "We couldn't read the booking response. Your booking may have succeeded; retry safely to check without creating a duplicate.",
        );
        return;
      }

      if (response.ok) {
        const parsedResponse =
          BookingResponseSchema.safeParse(responseBody);
        if (!parsedResponse.success) {
          setBookingStatus("uncertain");
          setBookingMessage(
            "The booking response was incomplete. Retry safely to check whether your booking succeeded.",
          );
          return;
        }
        setConfirmedBooking(parsedResponse.data.booking);
        setBookingStatus("confirmed");
        setBookingMessage(null);
        return;
      }

      const parsedError = BookingErrorSchema.safeParse(responseBody);
      if (
        response.status === 409 &&
        parsedError.success &&
        parsedError.data.code === "SLOT_UNAVAILABLE"
      ) {
        handleSlotConflict(attempt.payload.startsAt);
        return;
      }

      if (response.status >= 500) {
        setBookingStatus("uncertain");
        setBookingMessage(
          "We couldn't confirm the response. Your booking may have succeeded; retry safely to check without creating a duplicate.",
        );
        return;
      }

      setBookingStatus("error");
      setBookingMessage(
        parsedError.success
          ? parsedError.data.message
          : "We couldn't submit the booking. Please review your details and try again.",
      );
    } catch (error) {
      const networkMessage =
        error instanceof Error ? error.message : "The network request failed.";
      setBookingStatus("uncertain");
      setBookingMessage(
        `We couldn't confirm the response (${networkMessage}). Your booking may have succeeded; retry safely to check without creating a duplicate.`,
      );
    }
  }

  async function createBooking(values: BookingFormValues) {
    if (!selectedSlot) {
      return;
    }
    const parsedRequest = BookingRequestSchema.safeParse({
      serviceId: service.id,
      email: values.email,
      startsAt: selectedSlot,
    });
    if (!parsedRequest.success) {
      setBookingStatus("error");
      setBookingMessage(
        parsedRequest.error.issues[0]?.message ??
          "Please check your booking details.",
      );
      return;
    }

    const payload = parsedRequest.data;
    const fingerprint = JSON.stringify(payload);
    const currentAttempt = pendingAttemptRef.current;
    const attempt =
      currentAttempt?.fingerprint === fingerprint
        ? currentAttempt
        : {
            fingerprint,
            idempotencyKey: crypto.randomUUID(),
            payload,
            simulateResponseLoss,
          };

    pendingAttemptRef.current = attempt;
    await sendBookingAttempt(attempt);
  }

  async function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (await form.trigger("email")) {
      await createBooking(form.getValues());
    }
  }

  async function retryBooking() {
    const pendingAttempt = pendingAttemptRef.current;
    if (!pendingAttempt) {
      setBookingStatus("error");
      setBookingMessage(
        "The original booking details are no longer available. Please select a time and try again.",
      );
      return;
    }
    await sendBookingAttempt(pendingAttempt);
  }

  if (confirmedBooking) {
    return (
      <section
        aria-labelledby="booking-confirmation-heading"
        className="mt-7 max-w-2xl rounded-3xl border border-border bg-background p-5 shadow-sm sm:p-7"
      >
        <Badge variant="success" className="gap-2">
          <CheckCircle2 aria-hidden="true" />
          Booking confirmed
        </Badge>
        <h3
          id="booking-confirmation-heading"
          ref={confirmationHeadingRef}
          tabIndex={-1}
          className="mt-4 text-2xl font-semibold tracking-tight text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          You’re booked, {confirmedBooking.email}
        </h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Your appointment is confirmed. Keep this confirmation number for your
          records.
        </p>

        <dl className="mt-6 grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Service
            </dt>
            <dd className="mt-1 font-medium text-foreground">
              {confirmedBooking.serviceName}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Provider
            </dt>
            <dd className="mt-1 font-medium text-foreground">
              {confirmedBooking.provider}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Date and time
            </dt>
            <dd className="mt-1 font-medium text-foreground">
              {formatInTimeZone(
                confirmedBooking.startsAt,
                confirmedBooking.timeZone,
                "EEEE, MMMM d 'at' h:mm a zzz",
              )}
              <span className="mt-1 block text-xs text-muted-foreground">
                {confirmedBooking.timeZone}
              </span>
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Price
            </dt>
            <dd className="mt-1 font-medium text-foreground">
              {priceFormatter.format(confirmedBooking.price)}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Confirmation number
            </dt>
            <dd className="mt-1 font-mono text-sm text-foreground">
              {confirmedBooking.id.toUpperCase()}
            </dd>
          </div>
        </dl>

        <Link
          href="/#service-list"
          className={buttonVariants({
            variant: "outline",
            className: "mt-6 rounded-full",
          })}
        >
          Browse more services
        </Link>
      </section>
    );
  }

  return (
    <section
      aria-label="Appointment availability"
      aria-busy={bookingStatus === "submitting"}
      className="mt-7 max-w-3xl"
    >
      <p id="appointment-time-zone" className="text-sm text-muted-foreground">
        Dates and times are shown in {timeZone} ({timeZoneOffset}).
      </p>

      <div className="mt-5 grid gap-2">
        <label
          htmlFor="appointment-date"
          className="text-sm font-medium text-foreground"
        >
          Choose a date
        </label>
        <Input
          id="appointment-date"
          type="date"
          value={selectedDate}
          min={availability[0]?.date}
          max={availability.at(-1)?.date}
          aria-describedby="appointment-time-zone appointment-date-hint"
          disabled={isBookingLocked}
          onChange={(event) => chooseDate(event.target.value)}
          className="max-w-sm"
        />
        <p id="appointment-date-hint" className="text-xs text-muted-foreground">
          Choose a date in the next two weeks to check availability.{" "}
          {availability.length === 0 && (
            <Button
              type="button"
              variant="link"
              disabled={isBookingLocked}
              onClick={showNextAvailableDate}
              className="h-auto min-h-0 px-0 py-0"
            >
              Show the next available date
            </Button>
          )}
        </p>
      </div>

      {availability.length > 0 && (
        <>
          <div className="mt-6">
            <h3 className="text-sm font-medium text-foreground">
              Available dates
            </h3>
            <div
              role="group"
              aria-label="Available dates in the next two weeks"
              className="mt-3 flex gap-2 overflow-x-auto pb-2"
            >
              {availability.map((day) => {
                const isUnavailable = day.slots.length === 0;
                const dateLabel = formatDate(
                  day.date,
                  timeZone,
                  "EEE, MMM d",
                );
                const statusLabel =
                  day.status === "closed" ? "closed" : "fully booked";

                return (
                  <Button
                    key={day.date}
                    type="button"
                    variant={
                      selectedDate === day.date ? "secondary" : "outline"
                    }
                    disabled={isUnavailable || isBookingLocked}
                    aria-pressed={selectedDate === day.date}
                    aria-label={`${dateLabel}${isUnavailable ? `, ${statusLabel}` : ", available"}`}
                    onClick={() => chooseDate(day.date)}
                    className="min-w-28 flex-col gap-0 px-3 py-2"
                  >
                    <span>{dateLabel}</span>
                    <span className="text-xs font-normal">
                      {isUnavailable
                        ? statusLabel
                        : `${day.slots.length} times`}
                    </span>
                  </Button>
                );
              })}
            </div>
          </div>

          {selectedDay && selectedDay.slots.length > 0 ? (
            <fieldset className="mt-6" disabled={isBookingLocked}>
              <legend className="text-sm font-medium text-foreground">
                Available times for{" "}
                {formatDate(
                  selectedDay.date,
                  timeZone,
                  "EEEE, MMMM d",
                )}
              </legend>
              <div
                role="group"
                aria-label="Available appointment times"
                className="mt-3 flex flex-wrap gap-2"
              >
                {selectedDay.slots.map(({ startsAt }) => {
                  const isSelected = selectedSlot === startsAt;
                  const timeLabel = formatInTimeZone(
                    startsAt,
                    timeZone,
                    "h:mm a zzz",
                  );

                  return (
                    <Button
                      key={startsAt}
                      type="button"
                      variant={isSelected ? "secondary" : "outline"}
                      aria-pressed={isSelected}
                      onClick={() => chooseSlot(startsAt)}
                    >
                      {timeLabel}
                    </Button>
                  );
                })}
              </div>
              {selectedSlot && (
                <p role="status" className="mt-4 text-sm text-primary">
                  Selected:{" "}
                  {formatInTimeZone(
                    selectedSlot,
                    timeZone,
                    "EEEE, MMMM d 'at' h:mm a zzz",
                  )}
                </p>
              )}
            </fieldset>
          ) : selectedDate ? (
            <div className="mt-6 rounded-2xl border border-dashed border-border bg-card/60 p-5">
              <h3 className="font-semibold text-foreground">
                {selectedDay?.status === "closed"
                  ? "This provider is closed on this date"
                  : selectedDay
                    ? "No appointment times are available on this date"
                    : "No availability for this date"}
              </h3>
              <p
                role="status"
                className="mt-2 text-sm leading-6 text-muted-foreground"
              >
                Choose another date to see available appointment times.
              </p>
              {suggestedDates.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {suggestedDates.map((day) => (
                    <Button
                      key={day.date}
                      type="button"
                      variant="outline"
                      disabled={isBookingLocked}
                      onClick={() => chooseDate(day.date)}
                    >
                      {formatDate(day.date, timeZone, "EEE, MMM d")}
                    </Button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <p role="status" className="mt-6 text-sm text-muted-foreground">
              Select a date to see available appointment times.
            </p>
          )}
        </>
      )}

      {bookingMessage && (
        <p
          role={
            bookingStatus === "submitting" || bookingStatus === "uncertain"
              ? "status"
              : "alert"
          }
          className={`mt-5 rounded-xl border p-4 text-sm leading-6 ${
            bookingStatus === "uncertain"
              ? "border-amber-300 bg-amber-50 text-amber-950"
              : bookingStatus === "conflict" || bookingStatus === "error"
                ? "border-destructive/30 bg-destructive/5 text-destructive"
                : "border-border bg-background text-muted-foreground"
          }`}
        >
          {bookingMessage}
        </p>
      )}

      {selectedSlot && (
        <form
          noValidate
          onSubmit={handleFormSubmit}
          className="mt-6 max-w-xl rounded-2xl border border-border bg-background p-5 sm:p-6"
        >
          <h3 className="font-semibold text-foreground">
            Your booking details
          </h3>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            We’ll use your email for this appointment confirmation.
          </p>

          <div className="mt-5 grid gap-2">
            <label
              htmlFor="booking-email"
              className="text-sm font-medium text-foreground"
            >
              Email address
            </label>
            <Input
              {...emailRegistration}
              id="booking-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              disabled={isBookingLocked}
              aria-invalid={Boolean(form.formState.errors.email)}
              aria-describedby={
                form.formState.errors.email ? "booking-email-error" : undefined
              }
              onChange={(event) => {
                void emailRegistration.onChange(event);
                if (bookingStatus === "error") {
                  setBookingStatus("idle");
                  setBookingMessage(null);
                }
              }}
            />
            {form.formState.errors.email && (
              <p
                id="booking-email-error"
                role="alert"
                className="text-sm text-destructive"
              >
                {form.formState.errors.email.message}
              </p>
            )}
          </div>

          {process.env.NODE_ENV === "development" && (
            <div className="mt-4 flex items-start gap-2 rounded-xl bg-muted/60 p-3">
              <input
                id="simulate-response-loss"
                type="checkbox"
                checked={simulateResponseLoss}
                disabled={isBookingLocked}
                onChange={(event) =>
                  setSimulateResponseLoss(event.target.checked)
                }
                className="mt-1 size-4 accent-primary"
              />
              <label
                htmlFor="simulate-response-loss"
                className="text-xs leading-5 text-muted-foreground"
              >
                 test: simulate a lost response after the booking is saved.
                Retrying will use the same idempotency key.
              </label>
            </div>
          )}

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
            {bookingStatus === "uncertain" ? (
              <Button
                type="button"
                onClick={() => void retryBooking()}
                className="w-full rounded-full sm:w-auto"
              >
                Retry safely
              </Button>
            ) : (
              <Button
                type="submit"
                disabled={bookingStatus === "submitting"}
                className="w-full rounded-full sm:w-auto"
              >
                {bookingStatus === "submitting" ? (
                  <>
                    <LoaderCircle
                      aria-hidden="true"
                      className="animate-spin"
                    />
                    Submitting...
                  </>
                ) : (
                  <>Confirm booking · {priceFormatter.format(service.price)}</>
                )}
              </Button>
            )}
            
          </div>
        </form>
      )}
    </section>
  );
}
