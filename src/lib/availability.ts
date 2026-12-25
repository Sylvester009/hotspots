import { formatInTimeZone, fromZonedTime } from "date-fns-tz";

export type AvailabilitySlot = {
  startsAt: string;
};

export type AvailabilityDay = {
  date: string;
  status: "available" | "closed" | "fully-booked";
  slots: AvailabilitySlot[];
};

export const TIME_ZONE = "Africa/Lagos";

const SlotTimes = ["09:00", "11:30", "14:00", "16:30"];
const millisecondsPerDay = 24 * 60 * 60 * 1000;

export function getAvailability(
  timeZone: string,
  now = new Date(),
): AvailabilityDay[] {
  const firstDate = formatInTimeZone(now, timeZone, "yyyy-MM-dd");
  const firstDateUtc = Date.parse(`${firstDate}T00:00:00.000Z`);

  return Array.from({ length: 14 }, (_, index) => {
    const date = new Date(firstDateUtc + index * millisecondsPerDay)
      .toISOString()
      .slice(0, 10);
    const weekday = new Date(`${date}T12:00:00.000Z`).getUTCDay();

    if (weekday === 0) {
      return { date, status: "closed", slots: [] };
    }

    if (weekday === 3) {
      return { date, status: "fully-booked", slots: [] };
    }

    const slots = SlotTimes
      .map((time) => ({
        startsAt: fromZonedTime(`${date}T${time}:00`, timeZone),
      }))
      .filter(({ startsAt }) => startsAt > now)
      .map(({ startsAt }) => ({ startsAt: startsAt.toISOString() }));

    return {
      date,
      status: slots.length > 0 ? "available" : "fully-booked",
      slots,
    };
  });
}

export function formatDate(
  date: string,
  timeZone: string,
  format: string,
): string {
  return formatInTimeZone(
    fromZonedTime(`${date}T12:00:00`, timeZone),
    timeZone,
    format,
  );
}
