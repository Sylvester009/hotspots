import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  CalendarDays,
  Heart,
  Sparkles,
} from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Find your fit",
    description: "Explore services and discover the people behind them.",
    icon: Sparkles,
  },
  {
    number: "02",
    title: "Choose your moment",
    description: "See the options and find a time that works for you.",
    icon: CalendarDays,
  },
  {
    number: "03",
    title: "Feel good",
    description: "Make space in your calendar for a little self-care.",
    icon: Heart,
  },
];

export default function Home() {
  return (
    <main id="main" className="overflow-hidden">
      <section className="relative mx-auto grid min-h-[650px] max-w-7xl items-center gap-14 px-5 pb-20 pt-16 sm:px-8 sm:pt-20 lg:min-h-[700px] lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:px-12 lg:pb-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-52 top-20 size-[420px] rounded-full bg-[#f4e7e9] blur-3xl"
        />
        <div className="relative z-[1] max-w-2xl">
          <h1 className="max-w-[680px] text-5xl font-medium leading-[1.04] tracking-[-0.065em] text-foreground sm:text-6xl lg:text-[4.6rem]">
            Beauty appointments,
            <span className="mt-1 block font-serif italic font-normal text-primary">
              made personal.
            </span>
          </h1>
          <p className="mt-7 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            Find a service that feels like you, meet the people who make it
            special, and make a little room for yourself.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              href="#discover"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/15 transition hover:-translate-y-0.5 hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            >
              Explore hotspots
              <ArrowRight aria-hidden="true" size={16} />
            </Link>
          </div>
          <p className="mt-8 text-xs font-medium tracking-wide text-muted-foreground">
            A better kind of beauty appointment starts here.
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-[540px] lg:justify-self-end">
          <div
            aria-hidden="true"
            className="absolute inset-x-8 inset-y-5 rotate-[-5deg] rounded-[2.5rem] bg-[#e9dce4]"
          />
          <div className="relative overflow-hidden rounded-[2rem] bg-[#33232f] p-6 text-white shadow-2xl shadow-[#372532]/20 sm:p-9">
            <div
              aria-hidden="true"
              className="absolute -right-16 -top-20 size-64 rounded-full border-[1px] border-white/10"
            />
            <div
              aria-hidden="true"
              className="absolute -right-4 -top-8 size-44 rounded-full border-[1px] border-white/10"
            />
            <div className="relative">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-white/65">
                  A little time for you
                </span>
              </div>
              <div className="mt-16 max-w-sm">
                <p className="font-serif text-4xl leading-tight tracking-[-0.04em] sm:text-5xl">
                  The right hands.
                  <br />
                  The right feeling.
                </p>
                <p className="mt-4 max-w-xs text-sm leading-6 text-white/65">
                  Your next favorite service is closer than you think.
                </p>
              </div>
              <div className="mt-12 rounded-2xl border border-white/10 bg-white/[0.08] p-4 backdrop-blur-sm sm:p-5">
                <div className="flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-xl bg-[#f0dce5] text-[#563748]">
                    <CalendarDays aria-hidden="true" size={20} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">Made around you</p>
                    <p className="mt-1 text-xs text-white/60">
                      Discover. Choose. Book.
                    </p>
                  </div>
                  <ArrowRight
                    aria-hidden="true"
                    className="ml-auto text-white/60"
                    size={18}
                  />
                </div>
              </div>
            </div>
          </div>
          <div className="absolute -bottom-5 -left-3 rounded-2xl border border-black/[0.05] bg-white px-4 py-3 shadow-xl shadow-black/[0.06] sm:-left-8 sm:px-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.17em] text-muted-foreground">
              Make it yours
            </p>
            <p className="mt-1 text-sm font-semibold text-foreground">
              Your moment is waiting
            </p>
          </div>
        </div>
      </section>

      <section
        id="discover"
        className="scroll-mt-8 border-y border-black/[0.05] bg-white/65"
      >
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:px-12 lg:py-20">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.19em] text-primary">
              A softer way to book
            </p>
            <h2 className="mt-4 max-w-md text-3xl font-medium leading-tight tracking-[-0.05em] text-foreground sm:text-4xl">
              Good things start with feeling good.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-7 text-muted-foreground sm:text-base">
              Whether it is a refresh or a whole new look, finding your next
              beauty moment should feel easy from the very first step.
            </p>
          </div>

          <div
            id="how-it-works"
            className="grid scroll-mt-8 gap-3 sm:grid-cols-3"
          >
            {steps.map(({ number, title, description, icon: Icon }) => (
              <article
                key={number}
                className="rounded-2xl border border-black/[0.06] bg-[#fcfaf8] p-5 sm:p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold tracking-[0.14em] text-primary">
                    {number}
                  </span>
                  <Icon
                    aria-hidden="true"
                    className="text-primary/75"
                    size={18}
                    strokeWidth={1.7}
                  />
                </div>
                <h3 className="mt-8 text-base font-semibold tracking-[-0.02em] text-foreground">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
