"use client";

import { useId, useMemo, useState } from "react";
import { formatTime, site } from "@/data/site";
import { useTodayISO } from "@/hooks/useToday";
import { cn } from "@/lib/utils";
import { useStore } from "@/store/useStore";
import { FadeIn, SplitText } from "@/components/ui/SplitText";

const tableIcon: Record<string, string> = { two: "◦◦", four: "◦◦◦◦", six: "◦◦◦◦◦◦", counter: "▭" };

/**
 * Pick your table: 3D floor plan (canvas behind the transparent "plan window")
 * + a fully keyboard-operable radio list that mirrors and drives it.
 */
export function TablePicker() {
  const selected = useStore((s) => s.selectedTable);
  const hovered = useStore((s) => s.hoveredTable);
  const webgl = useStore((s) => s.webgl);
  const set = useStore((s) => s.set);
  const today = useTodayISO();
  const [date, setDate] = useState("");
  const [time, setTime] = useState<string>(site.reservation.times[2]);
  const [guests, setGuests] = useState(2);
  const [error, setError] = useState<string | null>(null);
  const ids = { date: useId(), time: useId(), guests: useId(), err: useId() };

  const table = site.tables.find((t) => t.id === selected) ?? null;
  const preview = site.tables.find((t) => t.id === (hovered ?? selected)) ?? null;
  const maxGuests = Math.min(site.reservation.maxGuests, table?.seats ?? site.reservation.maxGuests);
  const g = Math.min(guests, maxGuests);

  const dateLabel = useMemo(() => {
    if (!date) return "—";
    const d = new Date(`${date}T12:00:00`);
    return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
  }, [date]);

  const isMonday = date ? new Date(`${date}T12:00:00`).getDay() === 1 : false;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!table) return setError("Choose a table on the plan or from the list.");
    if (!date) return setError("Choose a date.");
    if (isMonday) return setError(`${site.closedNote}. Please choose another day.`);
    setError(null);
    set({
      toast: {
        id: Date.now(),
        title: "Request received (demo)",
        body: `${table.label} for ${g} on ${dateLabel} at ${formatTime(time)}. This is a front-end demo — nothing was sent.`,
      },
    });
  };

  return (
    <section id="reserve" aria-labelledby="reserve-title" className="relative px-5 py-[16svh] md:px-10">
      <div className="grid gap-10 md:grid-cols-[minmax(0,30rem)_1fr]">
        {/* Plan window — the 3D floor plan shows through here */}
        {webgl && (
          <div className="md:order-2">
            <div
              data-plan-hit
              data-cursor
              aria-hidden
              className="relative h-[62svh] md:sticky md:top-[12svh] md:h-[76svh]"
            >
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center md:bottom-6">
                <p className="label-caps rounded-full bg-charcoal/80 px-4 py-2 text-[0.6rem] text-ivory/90">
                  {preview ? `${preview.label} · ${preview.seats} seats` : "Tap a table to choose"}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="md:order-1">
          <div className="rounded-[2rem] border border-ivory/10 bg-[#120e0c]/90 p-6 shadow-[0_30px_120px_rgba(0,0,0,0.55)] md:p-9">
            <p className="label-caps text-copper">06 — Pick your table</p>
            <SplitText as="h2" id="reserve-title" text="Choose your seat by the fire." className="display mt-4 text-[clamp(2.2rem,4.6vw,3.8rem)] text-ivory" />

            <form onSubmit={submit} noValidate className="mt-8 space-y-8" aria-describedby={error ? ids.err : undefined}>
              <fieldset>
                <legend className="label-caps mb-3 text-[0.62rem] text-ash">Table</legend>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {site.tables.map((t) => {
                    const on = selected === t.id;
                    return (
                      <label
                        key={t.id}
                        onMouseEnter={() => set({ hoveredTable: t.id })}
                        onMouseLeave={() => set({ hoveredTable: null })}
                        className={cn(
                          "group flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-3 transition-colors duration-500 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ember",
                          on ? "border-ember bg-ember/10" : "border-ivory/10 hover:border-ivory/30",
                          t.kind === "counter" && "sm:col-span-2",
                        )}
                      >
                        <input
                          type="radio"
                          name="table"
                          value={t.id}
                          checked={on}
                          onChange={() => set({ selectedTable: t.id })}
                          onFocus={() => set({ hoveredTable: t.id })}
                          onBlur={() => set({ hoveredTable: null })}
                          className="sr-only"
                        />
                        <span>
                          <span className="block text-ivory">{t.label}</span>
                          <span className="block text-xs text-ash">
                            {t.seats} seats · {t.note}
                          </span>
                        </span>
                        <span aria-hidden className={cn("font-mono text-xs tracking-widest", on ? "text-ember" : "text-ash")}>
                          {tableIcon[t.kind]}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-1">
                  <label htmlFor={ids.date} className="label-caps mb-2 block text-[0.62rem] text-ash">
                    Date
                  </label>
                  <input
                    id={ids.date}
                    type="date"
                    min={today || undefined}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    aria-invalid={isMonday || undefined}
                    className="w-full rounded-lg border border-ivory/15 bg-charcoal px-3 py-2.5 text-ivory"
                  />
                </div>
                <div>
                  <label htmlFor={ids.time} className="label-caps mb-2 block text-[0.62rem] text-ash">
                    Time
                  </label>
                  <select
                    id={ids.time}
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full rounded-lg border border-ivory/15 bg-charcoal px-3 py-2.5 text-ivory"
                  >
                    {site.reservation.times.map((t) => (
                      <option key={t} value={t}>
                        {formatTime(t)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <span id={ids.guests} className="label-caps mb-2 block text-[0.62rem] text-ash">
                    Guests
                  </span>
                  <div role="group" aria-labelledby={ids.guests} className="flex items-center justify-between rounded-lg border border-ivory/15 bg-charcoal">
                    <button
                      type="button"
                      onClick={() => setGuests(Math.max(1, g - 1))}
                      disabled={g <= 1}
                      aria-label="Fewer guests"
                      className="px-3.5 py-2.5 text-ivory disabled:opacity-30"
                    >
                      −
                    </button>
                    <output aria-live="polite" className="tabular-nums text-ivory">
                      {g}
                    </output>
                    <button
                      type="button"
                      onClick={() => setGuests(Math.min(maxGuests, g + 1))}
                      disabled={g >= maxGuests}
                      aria-label="More guests"
                      className="px-3.5 py-2.5 text-ivory disabled:opacity-30"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
              {isMonday && <p className="-mt-4 text-sm text-ember-soft">{site.closedNote}.</p>}

              {/* Summary card */}
              <FadeIn className="rounded-2xl border border-copper/30 bg-[linear-gradient(140deg,rgba(184,115,51,0.12),rgba(12,10,9,0))] p-5">
                <p className="label-caps text-[0.6rem] text-copper">Your evening</p>
                <dl className="mt-3 grid grid-cols-2 gap-y-2 text-sm sm:grid-cols-4">
                  <dt className="sr-only">Table</dt>
                  <dd className="col-span-2 font-display text-xl text-ivory">{table?.label ?? "No table yet"}</dd>
                  <dt className="sr-only">Date</dt>
                  <dd className="text-ivory/80">{dateLabel}</dd>
                  <dt className="sr-only">Time and guests</dt>
                  <dd className="text-ivory/80">
                    {formatTime(time)} · {g} {g === 1 ? "guest" : "guests"}
                  </dd>
                </dl>
              </FadeIn>

              {error && (
                <p id={ids.err} role="alert" className="text-sm text-ember-soft">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="label-caps w-full rounded-full bg-ember px-6 py-4 text-charcoal transition-colors duration-500 hover:bg-ivory"
              >
                Request reservation (demo)
              </button>
              <p className="text-center text-xs text-ash">Front-end demo only. No booking is made and no data leaves your browser.</p>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
