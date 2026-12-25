# hotspots

hotspots is a responsive beauty-service discovery and appointment-booking
frontend built with Next.js and TypeScript. Customers can browse services,
view provider profiles, check appointment availability, and submit a booking.

## Getting started

### Prerequisites

- Node.js 20.9.0 or later
- npm

### Install and run

```bash
npm ci
cp .env.example .env.local
npm run dev
```

If `.env.local` already exists, edit it instead of overwriting it. Open
<http://localhost:3000> in a browser.

The development server is configured to use port `3000`. The staging API
currently allows that browser origin for CORS; changing the port may prevent
the browser from calling the API.

### Available commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server on port 3000 |
| `npm run lint` | Run ESLint |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build (run `npm run build` first) |

There is currently no automated test script configured.

## Environment variables and API configuration

Set the API origin in `.env.local`:

| Variable | Required | Example | Description |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_HIRING_API_ORIGIN` | Yes | `https://staging-api.hotspotsbeauty.com` | Origin of the hiring API. Do not append `/api/v1/fe/hiring`; the app adds that path prefix. |

`.env.example` contains the staging default. `.env.local` is ignored by Git;
do not commit local environment files. This variable is prefixed with
`NEXT_PUBLIC_` because requests are made directly from the browser. It is
public configuration, not a place for API keys or other secrets. Set it before
starting the dev server or building the app; restart or rebuild after changing
it.

The API URL builder in `src/lib/api-config.ts` combines the configured origin
with `/api/v1/fe/hiring`. Request and response schemas, timeouts, and fetch
helpers are in `src/lib/hiring-services.ts`; API requests time out after 20
seconds. The current flow calls:

- `POST /services/list` and `POST /service-categories/list` for the catalog
- `GET /services/{id}` for service details
- `GET /providers/{id}` for provider profiles
- `POST /providers/{providerId}/availability-calendar` for month availability
- `POST /providers/{providerId}/available-slots` for a selected date
- `POST /providers/{providerId}/bookings` to submit a booking

These are relative to `/api/v1/fe/hiring`. The browser calls the configured
API directly to work with its CORS policy; there is no server-side API proxy
or API credential in this app.

## Application flow

1. The home page loads services and categories. Customers can filter by
   category and price and navigate paginated results.
2. A service page shows the API-provided service, category, provider, and
   price. It loads the provider's calendar and the selected date's available
   times.
3. The customer selects a time and enters an email address. Booking requests
   include a UUID idempotency key. If the response is uncertain, retrying
   reuses the same key; a conflict refreshes availability so another time can
   be selected.
4. Provider profile pages show the provider name, slug, and service categories.

Loading, empty, error, and not-found states are included in the relevant
screens. Interactive controls have labels and keyboard focus styles.

## Project structure

```text
src/
  app/
    page.tsx                     Home page and service catalog
    layout.tsx                   Shared page shell, metadata, and fonts
    globals.css                  Global styles and design tokens
    services/[id]/               Service detail route and loading/error states
    providers/[id]/              Provider profile route and loading state
    api/bookings/route.ts         Legacy in-memory demo booking endpoint
  components/
    service-catalog.tsx          Service listing, filters, and pagination
    service-details-client.tsx   Service detail view
    appointment-picker.tsx       Calendar, slots, email, and booking flow
    provider-details-client.tsx  Provider profile view
    ui/                          Reusable buttons, cards, inputs, badges, skeletons
  lib/
    api-config.ts                Hiring API origin and path construction
    hiring-services.ts           Hiring API schemas and fetch helpers
    booking.ts                   Email validation and legacy booking schemas
    availability.ts              Time-zone/date formatting and demo availability
    data.ts                      Demo services used by the legacy mock endpoint
public/                          Static assets
.env.example                     Local API configuration template
```

Dynamic route pages validate IDs before rendering their client views. The
service and provider clients fetch their API data in the browser and provide
retryable loading/error states.

## Technology choices

- **Next.js App Router, React, and TypeScript** provide the page routes,
  layouts, loading boundaries, and typed UI.
- **Tailwind CSS v4** and CSS custom properties define the responsive styles
  and reusable color tokens. The shared UI primitives use Base UI and
  class-variance-authority.
- **Zod** validates API payloads and form values. **React Hook Form** manages
  email validation and submission.
- **date-fns-tz** converts API local clock times and formats dates in the
  configured appointment time zone.
- **Geist and Geist Mono** are loaded through `next/font`; **Lucide** supplies
  icons.

## Assumptions, trade-offs, and limitations

- The default API origin is the staging environment. Its data is temporary
  and may reset.
- The app currently uses `Africa/Lagos` as the appointment time zone. The
  availability API returns local clock times but does not provide a provider
  time-zone field.
- The service detail API does not provide a description or duration, so those
  fields are not invented or displayed.
- The catalog currently has category and price filters, but no search or
  provider filter.
- Booking is sent directly from the browser. There is no authentication,
  payment flow, or application backend.
- An uncertain booking attempt and its idempotency key are kept in component
  memory. Refreshing or closing the page loses that retry context. The API
  does not expose a booking-status lookup, and its `409` response can indicate
  either a slot conflict or an idempotency-key conflict.
- `src/app/api/bookings/route.ts` is a legacy in-memory demo endpoint and is
  not used by the current appointment flow. `src/lib/data.ts` supplies its
  demo records; the active catalog and booking flow use the hiring API.

## Possible improvements

- Add automated tests for API schema handling, date/time-zone conversion,
  calendar navigation, booking conflicts, and idempotent retries.
- Persist an uncertain booking attempt safely across reloads and use a
  booking-status endpoint if the API provides one.
- Clarify the API's provider time-zone and booking conflict/error response
  contracts; display service descriptions and durations if those fields
  become available.
- Add search or additional catalog filters if supported and desired.
- Remove the unused demo booking route and fixtures once the API-backed flow
  is the only supported mode.
- Add production monitoring and perform broader keyboard and screen-reader
  testing.
