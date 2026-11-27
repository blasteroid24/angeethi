"use client";

import { formatTime, site } from "@/data/site";
import { useToday } from "@/hooks/useToday";
import { cn } from "@/lib/utils";
import { FadeIn, SplitText } from "@/components/ui/SplitText";

function MapCard() {
  return (
    <figure className="overflow-hidden rounded-2xl border border-ivory/10 bg-[#120e0c]">
      <svg viewBox="0 0 400 260" className="h-auto w-full" role="img" aria-labelledby="map-title map-desc">
        <title id="map-title">Stylised map</title>
        <desc id="map-desc">{`A stylised street map with a pin at ${site.contact.address}. Not to scale.`}</desc>
        <defs>
          <radialGradient id="pinGlow">
            <stop offset="0" stopColor="#ff6a2b" stopOpacity="0.55" />
            <stop offset="1" stopColor="#ff6a2b" stopOpacity="0" />
          </radialGradient>
          <pattern id="blocks" width="40" height="40" patternUnits="userSpaceOnUse">
            <rect width="40" height="40" fill="#120e0c" />
            <rect x="4" y="4" width="32" height="32" rx="3" fill="#1a1512" />
          </pattern>
        </defs>
        <rect width="400" height="260" fill="url(#blocks)" />
        {/* river */}
        <path d="M-10 210 C 80 180, 140 250, 230 215 S 360 170, 420 200 L 420 270 L -10 270 Z" fill="#14202a" opacity="0.9" />
        {/* main roads */}
        <g stroke="#2c241f" strokeWidth="12" fill="none" strokeLinecap="round">
          <path d="M-10 92 L 410 70" />
          <path d="M150 -10 L 182 270" />
          <path d="M300 -10 C 290 80, 330 140, 320 270" />
        </g>
        <g stroke="#3a2f27" strokeWidth="2" fill="none" strokeDasharray="5 6">
          <path d="M-10 92 L 410 70" />
          <path d="M150 -10 L 182 270" />
        </g>
        <text x="20" y="80" fill="#9b8f84" fontSize="9" letterSpacing="2" fontFamily="var(--font-jost)">
          CIVIL LINES
        </text>
        <text x="190" y="250" fill="#5d7486" fontSize="9" letterSpacing="2" fontFamily="var(--font-jost)">
          RIVERSIDE
        </text>
        <circle cx="236" cy="122" r="46" fill="url(#pinGlow)" />
        <circle cx="236" cy="122" r="7" fill="#ff6a2b" />
        <circle cx="236" cy="122" r="13" fill="none" stroke="#ff6a2b" strokeOpacity="0.6" />
        <text x="252" y="118" fill="#f1e8da" fontSize="13" fontFamily="var(--font-bodoni)">
          {site.name}
        </text>
        <text x="252" y="134" fill="#9b8f84" fontSize="9" fontFamily="var(--font-jost)">
          {site.contact.streetAddress}
        </text>
      </svg>
      <figcaption className="label-caps p-4 text-[0.55rem] text-ash">Not to scale</figcaption>
    </figure>
  );
}

export function Visit() {
  const today = useToday();
  return (
    <section id="visit" aria-labelledby="visit-title" className="relative px-5 py-[18svh] md:px-10">
      <div className="mx-auto max-w-6xl rounded-[2rem] bg-[radial-gradient(120%_90%_at_50%_40%,rgba(12,10,9,0.92),rgba(12,10,9,0.75)_60%,rgba(12,10,9,0))] py-6">
        <p className="label-caps text-copper">08 — Voices & Visit</p>
        <SplitText as="h2" id="visit-title" text="Come hungry. Leave smelling faintly of smoke." className="display mt-4 max-w-4xl text-[clamp(2.3rem,5.5vw,4.8rem)] text-ivory" />

        <ul className="mt-14 grid gap-6 md:grid-cols-3" aria-label="Guest reviews (fictional)">
          {site.reviews.map((r, i) => (
            <FadeIn as="li" key={r.name} delay={i * 0.12} className="rounded-2xl border border-ivory/10 bg-[#120e0c]/80 p-6">
              <figure>
                <blockquote className="font-display text-xl leading-snug text-ivory/90 italic">“{r.quote}”</blockquote>
                <figcaption className="label-caps mt-5 text-[0.6rem] text-ash">
                  {r.name} · {r.context}
                </figcaption>
              </figure>
            </FadeIn>
          ))}
        </ul>
        <p className="mt-3 text-xs text-ash">Reviews are fictional placeholders.</p>

        <div className="mt-16 grid gap-10 md:grid-cols-2">
          <FadeIn>
            <h3 className="label-caps text-copper">Hours</h3>
            <table className="mt-4 w-full text-left">
              <caption className="sr-only">Opening hours. {site.closedNote}.</caption>
              <tbody>
                {site.hours.map((h) => {
                  const isToday = h.day === today;
                  return (
                    <tr
                      key={h.day}
                      className={cn("border-b border-ivory/10", isToday && "text-ember-soft")}
                      aria-current={isToday ? "date" : undefined}
                    >
                      <th scope="row" className="py-3 font-normal">
                        {h.label}
                        {isToday && <span className="label-caps ml-3 rounded-full bg-ember/15 px-2 py-0.5 text-[0.55rem] text-ember">Today</span>}
                      </th>
                      <td className="py-3 text-right tabular-nums">
                        {h.open && h.close ? `${formatTime(h.open)} – ${formatTime(h.close)}` : <span className="text-ash">Closed</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="label-caps mt-4 text-[0.62rem] text-ash">{site.closedNote}</p>
          </FadeIn>

          <FadeIn delay={0.1}>
            <MapCard />
            <address className="mt-6 not-italic">
              <p className="font-display text-2xl text-ivory">{site.contact.address}</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <a href={site.contact.phoneHref} className="label-caps rounded-full border border-ivory/20 px-5 py-3 text-ivory transition-colors duration-500 hover:border-ember hover:text-ember">
                  Call {site.contact.phone}
                </a>
                <a
                  href={site.contact.directionsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="label-caps rounded-full border border-ivory/20 px-5 py-3 text-ivory transition-colors duration-500 hover:border-ember hover:text-ember"
                >
                  Directions<span className="sr-only"> (opens in a new tab)</span> ↗
                </a>
              </div>
            </address>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
