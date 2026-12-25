"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { formatInTimeZone, fromZonedTime } from "date-fns-tz";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { customerEmailSchema } from "@/lib/booking";
import { formatDate } from "@/lib/availability";
import {
  createHiringBooking,
  fetchHiringAvailabilityCalendar,
  fetchHiringAvailableSlots,
  HiringApiError,
  hiringBookingRequestSchema,
  type AvailabilityCalendarResponse,
  type AvailableSlotsResponse,
  type HiringBookingRequest,
  type HiringBookingResponse,
  type HiringServiceDetails,
} from "@/lib/hiring-services";

const bookingFormSchema = z.object({ email: customerEmailSchema });
type BookingFormValues = z.infer<typeof bookingFormSchema>;
type CalendarDay = AvailabilityCalendarResponse["calendar"][number];
type AvailableSlot = AvailableSlotsResponse["slots"][number] & {
  startsAt: string;
};

type CalendarLoadState =
  | {
      key: string;
      status: "success";
      calendar: CalendarDay[];
    }
  | {
      key: string;
      status: "error";
      error: Error;
    };

type SlotsLoadState =
  | {
      key: string;
      status: "success";
      slots: AvailableSlot[];
    }
  | {
      key: string;
      status: "error";
      error: Error;
    };

type BookingAttempt = {
  fingerprint: string;
  idempotencyKey: string;
  payload: HiringBookingRequest;
};

type BookingConfirmation = HiringBookingResponse & { email: string };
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

const weekdayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function getError(error: unknown, message: string) {
  return error instanceof Error ? error : new Error(message);
}

export default function AppointmentPicker({
  service,
  timeZone,
}: {
  service: Pick<HiringServiceDetails, "id" | "name" | "price" | "provider">;
  timeZone: string;
}) {
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const currentMonth = formatInTimeZone(new Date(), timeZone, "yyyy-MM");
    const [year, month] = currentMonth.split("-").map(Number);
    return { year, month };
  });
  const [calendarRetryCount, setCalendarRetryCount] = useState(0);
  const [calendarLoadState, setCalendarLoadState] =
    useState<CalendarLoadState | null>(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [slotRetryCount, setSlotRetryCount] = useState(0);
  const [slotsLoadState, setSlotsLoadState] =
    useState<SlotsLoadState | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [bookingStatus, setBookingStatus] = useState<BookingStatus>("idle");
  const [bookingMessage, setBookingMessage] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] =
    useState<BookingConfirmation | null>(null);
  const pendingAttemptRef = useRef<BookingAttempt | null>(null);
  const confirmationHeadingRef = useRef<HTMLHeadingElement>(null);
  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: { email: "" },
  });
  const emailRegistration = form.register("email");

  const monthKey = `${visibleMonth.year}-${String(visibleMonth.month).padStart(2, "0")}`;
  const calendarRequestKey = `${service.provider.id}:${service.id}:${monthKey}:${calendarRetryCount}`;
  const calendarState =
    calendarLoadState?.key === calendarRequestKey ? calendarLoadState : null;
  const calendarDays =
    calendarState?.status === "success" ? calendarState.calendar : [];
  const calendarError =
    calendarState?.status === "error" ? calendarState.error : null;
  const isCalendarPending = calendarState === null;
  const today = formatInTimeZone(new Date(), timeZone, "yyyy-MM-dd");
  const monthLabel = formatInTimeZone(
    new Date(Date.UTC(visibleMonth.year, visibleMonth.month - 1, 1, 12)),
    timeZone,
    "MMMM yyyy",
  );

  const slotsRequestKey = selectedDate
    ? `${service.provider.id}:${service.id}:${selectedDate}:${slotRetryCount}`
    : "";
  const slotsState =
    slotsLoadState?.key === slotsRequestKey ? slotsLoadState : null;
  const slotError = slotsState?.status === "error" ? slotsState.error : null;
  const isSlotsPending = Boolean(selectedDate) && slotsState === null;
  const availableSlots =
    slotsState?.status === "success" ? slotsState.slots : [];

  const isBookingLocked =
    bookingStatus === "submitting" || bookingStatus === "uncertain";
  const currentMonthDate = new Date(
    Date.UTC(visibleMonth.year, visibleMonth.month - 1, 1),
  );
  const leadingDays = currentMonthDate.getUTCDay();
  const daysInMonth = new Date(
    Date.UTC(visibleMonth.year, visibleMonth.month, 0),
  ).getUTCDate();
  const calendarByDate = new Map(
    calendarDays.map((day) => [day.date, day] as const),
  );
  const calendarCells = [
    ...Array.from({ length: leadingDays }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => {
      const date = `${monthKey}-${String(index + 1).padStart(2, "0")}`;
      return { date, day: calendarByDate.get(date) };
    }),
  ];
  const canGoToPreviousMonth =
    visibleMonth.year > 2026 || visibleMonth.month > 1;
  const canGoToNextMonth =
    visibleMonth.year < 9999 || visibleMonth.month < 12;
  const timeZoneOffset = formatInTimeZone(new Date(), timeZone, "zzz");

  useEffect(() => {
    const controller = new AbortController();
    let isCancelled = false;

    void fetchHiringAvailabilityCalendar(
      service.provider.id,
      {
        items: [{ serviceId: service.id, quantity: 1 }],
        month: visibleMonth.month,
        year: visibleMonth.year,
      },
      controller.signal,
    ).then(
      (response) => {
        if (!isCancelled) {
          setCalendarLoadState({
            key: calendarRequestKey,
            status: "success",
            calendar: response.calendar,
          });
        }
      },
      (error: unknown) => {
        if (!isCancelled && !controller.signal.aborted) {
          setCalendarLoadState({
            key: calendarRequestKey,
            status: "error",
            error: getError(
              error,
              "Unable to load appointment dates. Please try again.",
            ),
          });
        }
      },
    );

    return () => {
      isCancelled = true;
      controller.abort();
    };
  }, [
    calendarRequestKey,
    service.id,
    service.provider.id,
    visibleMonth.month,
    visibleMonth.year,
  ]);

  useEffect(() => {
    if (!selectedDate) {
      return;
    }

    const controller = new AbortController();
    let isCancelled = false;

    void fetchHiringAvailableSlots(
      service.provider.id,
      {
        date: selectedDate,
        items: [{ serviceId: service.id, quantity: 1 }],
      },
      controller.signal,
    ).then(
      (response) => {
        if (!isCancelled) {
          const now = Date.now();
          const slots = response.slots
            .map((slot) => ({
              ...slot,
              startsAt: fromZonedTime(
                `${selectedDate}T${slot.start}:00`,
                timeZone,
              ).toISOString(),
            }))
            .filter((slot) => Date.parse(slot.startsAt) > now);
          setSlotsLoadState({
            key: slotsRequestKey,
            status: "success",
            slots,
          });
        }
      },
      (error: unknown) => {
        if (!isCancelled && !controller.signal.aborted) {
          setSlotsLoadState({
            key: slotsRequestKey,
            status: "error",
            error: getError(
              error,
              "Unable to load appointment times. Please try again.",
            ),
          });
        }
      },
    );

    return () => {
      isCancelled = true;
      controller.abort();
    };
  }, [
    selectedDate,
    service.id,
    service.provider.id,
    slotsRequestKey,
    timeZone,
  ]);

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
    setSelectedDate(date);
    setSelectedSlot(null);
    pendingAttemptRef.current = null;
    clearBookingFeedback();
  }

  function changeMonth(offset: number) {
    if (isBookingLocked) {
      return;
    }

    const nextMonth = new Date(
      Date.UTC(visibleMonth.year, visibleMonth.month - 1 + offset, 1),
    );
    if (nextMonth.getUTCFullYear() < 2026) {
      return;
    }

    setVisibleMonth({
      year: nextMonth.getUTCFullYear(),
      month: nextMonth.getUTCMonth() + 1,
    });
    setSelectedDate("");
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

  function handleSlotConflict() {
    setSelectedSlot(null);
    pendingAttemptRef.current = null;
    setBookingStatus("conflict");
    setBookingMessage(
      "That time or booking request is already in use. Availability has been refreshed. If you were retrying a booking whose result was uncertain, verify it with the provider before booking another time.",
    );
    setCalendarRetryCount((count) => count + 1);
    setSlotRetryCount((count) => count + 1);
  }

  async function sendBookingAttempt(attempt: BookingAttempt) {
    setBookingStatus("submitting");
    setBookingMessage("Submitting your booking securely...");

    try {
      const booking = await createHiringBooking(
        service.provider.id,
        attempt.payload,
        new AbortController().signal,
      );

      if (
        booking.providerId !== service.provider.id ||
        booking.serviceId !== service.id ||
        Date.parse(booking.startsAt) !== Date.parse(attempt.payload.startsAt)
      ) {
        throw new Error(
          "The booking API returned details for a different appointment.",
        );
      }

      setConfirmedBooking({ ...booking, email: attempt.payload.email });
      setBookingStatus("confirmed");
      setBookingMessage(null);
    } catch (error: unknown) {
      if (error instanceof HiringApiError && error.status === 409) {
        handleSlotConflict();
        return;
      }

      if (error instanceof HiringApiError && error.status < 500) {
        pendingAttemptRef.current = null;
        setBookingStatus("error");
        setBookingMessage(error.message);
        return;
      }

      const detail =
        error instanceof HiringApiError || !(error instanceof Error)
          ? ""
          : ` (${error.message})`;
      setBookingStatus("uncertain");
      setBookingMessage(
        `We couldn't confirm the response${detail}. Your booking may have succeeded; retry safely to check using the same idempotency key.`,
      );
    }
  }

  async function createBooking(values: BookingFormValues) {
    if (!selectedSlot) {
      return;
    }

    const fingerprint = JSON.stringify({
      email: values.email,
      serviceId: service.id,
      startsAt: selectedSlot,
    });
    const previousAttempt = pendingAttemptRef.current;
    const idempotencyKey =
      previousAttempt?.fingerprint === fingerprint
        ? previousAttempt.idempotencyKey
        : crypto.randomUUID();
    const parsedRequest = hiringBookingRequestSchema.safeParse({
      email: values.email,
      idempotencyKey,
      serviceId: service.id,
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

    const attempt = {
      fingerprint,
      idempotencyKey,
      payload: parsedRequest.data,
    };
    pendingAttemptRef.current = attempt;
    await sendBookingAttempt(attempt);
  }

  async function handleBookingFormSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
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
        "The original booking details are no longer available. Select a time and try again.",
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
            <dd className="mt-1 font-medium text-foreground">{service.name}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Provider
            </dt>
            <dd className="mt-1 font-medium text-foreground">
              {service.provider.name}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Date and time
            </dt>
            <dd className="mt-1 font-medium text-foreground">
              {formatInTimeZone(
                confirmedBooking.startsAt,
                timeZone,
                "EEEE, MMMM d 'at' h:mm a zzz",
              )}
              <span className="mt-1 block text-xs text-muted-foreground">
                {timeZone}
              </span>
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Price
            </dt>
            <dd className="mt-1 font-medium text-foreground">
              {priceFormatter.format(service.price)}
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
      aria-busy={
        isCalendarPending ||
        isSlotsPending ||
        bookingStatus === "submitting"
      }
      className="mt-7 max-w-3xl"
    >
      <p id="appointment-time-zone" className="text-sm text-muted-foreground">
        Dates and times are shown in {timeZone} ({timeZoneOffset}).
      </p>

      <div className="mt-5 rounded-2xl border border-border bg-background p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-semibold text-foreground">{monthLabel}</h3>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Previous month"
              disabled={!canGoToPreviousMonth || isBookingLocked}
              onClick={() => changeMonth(-1)}
            >
              <ChevronLeft aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Next month"
              disabled={!canGoToNextMonth || isBookingLocked}
              onClick={() => changeMonth(1)}
            >
              <ChevronRight aria-hidden="true" />
            </Button>
          </div>
        </div>

        {isCalendarPending ? (
          <p role="status" className="py-8 text-center text-sm text-muted-foreground">
            Loading appointment dates...
          </p>
        ) : calendarError ? (
          <div className="py-7 text-center">
            <p role="alert" className="text-sm text-destructive">
              {calendarError.message}
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-3"
              onClick={() => setCalendarRetryCount((count) => count + 1)}
            >
              Retry dates
            </Button>
          </div>
        ) : calendarDays.length === 0 ? (
          <p role="status" className="py-8 text-center text-sm text-muted-foreground">
            No appointment dates were returned for this month. Try another
            month.
          </p>
        ) : (
          <>
            <div
              aria-hidden="true"
              className="mt-5 grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted-foreground"
            >
              {weekdayLabels.map((label) => (
                <span key={label} className="py-2">
                  {label}
                </span>
              ))}
            </div>
            <div
              role="group"
              aria-label={`Appointment dates for ${monthLabel}`}
              className="grid grid-cols-7 gap-1"
            >
              {calendarCells.map((cell, index) =>
                cell ? (
                  <CalendarDateButton
                    key={cell.date}
                    date={cell.date}
                    day={cell.day}
                    timeZone={timeZone}
                    selected={selectedDate === cell.date}
                    disabled={cell.date < today || isBookingLocked}
                    onSelect={chooseDate}
                  />
                ) : (
                  <span
                    key={`empty-${index}`}
                    aria-hidden="true"
                    className="min-h-16"
                  />
                ),
              )}
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Dates marked Open have appointment times. Closed and fully booked
              dates can’t be selected.
            </p>
          </>
        )}
      </div>

      {selectedDate && (
        <div className="mt-6">
          <h3 className="text-sm font-medium text-foreground">
            Available times for{" "}
            {formatDate(selectedDate, timeZone, "EEEE, MMMM d")}
          </h3>

          {isSlotsPending ? (
            <p role="status" className="mt-3 text-sm text-muted-foreground">
              Loading available times...
            </p>
          ) : slotError ? (
            <div className="mt-3">
              <p role="alert" className="text-sm text-destructive">
                {slotError.message}
              </p>
              <Button
                type="button"
                variant="outline"
                className="mt-3"
                onClick={() => setSlotRetryCount((count) => count + 1)}
              >
                Retry times
              </Button>
            </div>
          ) : availableSlots.length > 0 ? (
            <fieldset className="mt-3" disabled={isBookingLocked}>
              <legend className="sr-only">Choose an appointment time</legend>
              <div
                role="group"
                aria-label="Available appointment times"
                className="flex flex-wrap gap-2"
              >
                {availableSlots.map(({ startsAt }) => {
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
          ) : (
            <div className="mt-3 rounded-2xl border border-dashed border-border bg-card/60 p-5">
              <p role="status" className="text-sm leading-6 text-muted-foreground">
                No appointment times are available for this date now. Choose
                another open date.
              </p>
            </div>
          )}
        </div>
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
          onSubmit={handleBookingFormSubmit}
          className="mt-6 max-w-xl rounded-2xl border border-border bg-background p-5 sm:p-6"
        >
          <h3 className="font-semibold text-foreground">Your booking details</h3>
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

function CalendarDateButton({
  date,
  day,
  timeZone,
  selected,
  disabled,
  onSelect,
}: {
  date: string;
  day: CalendarDay | undefined;
  timeZone: string;
  selected: boolean;
  disabled: boolean;
  onSelect: (date: string) => void;
}) {
  const statusLabel =
    day?.status === "available"
      ? "Open"
      : day?.status === "closed"
        ? "Closed"
        : day
          ? "Full"
          : "No data";
  const accessibleStatus =
    day?.status === "available"
      ? "available"
      : day?.status === "closed"
        ? "closed"
        : day
          ? "fully booked"
          : "availability not provided";

  return (
    <Button
      type="button"
      variant={selected ? "secondary" : "outline"}
      disabled={disabled || day?.status !== "available"}
      aria-pressed={selected}
      aria-label={`${formatDate(date, timeZone, "EEEE, MMMM d")}, ${accessibleStatus}`}
      onClick={() => onSelect(date)}
      className="min-h-16 w-full flex-col gap-0 px-0.5 py-2 text-xs"
    >
      <span className="font-semibold">{Number(date.slice(-2))}</span>
      <span aria-hidden="true" className="text-[10px] leading-3">
        {statusLabel}
      </span>
    </Button>
  );
}
