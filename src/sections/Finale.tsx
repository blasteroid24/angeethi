"use client";

import { site } from "@/data/site";
import { scrollToId } from "@/lib/scroll";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { SplitText } from "@/components/ui/SplitText";

export function Finale() {
  return (
    <>
      <section id="finale" aria-labelledby="finale-title" className="relative h-[190svh] px-5 md:px-10">
        <div className="sticky top-0 mx-auto flex h-svh max-w-4xl flex-col items-center justify-center text-center">
          <p className="label-caps text-copper">09 — Embers</p>
          <SplitText
            as="h2"
            id="finale-title"
            text="The fire is already lit."
            className="display mt-5 text-[clamp(3rem,9vw,8rem)] text-ivory"
          />
          <p className="mt-6 max-w-md text-ash">Long after the flames settle, the coals keep their heat. So will you.</p>
          <div className="mt-12">
            <MagneticButton
              href="#reserve"
              onClick={(e) => {
                e.preventDefault();
                scrollToId("reserve");
              }}
            >
              Reserve a table
            </MagneticButton>
          </div>
        </div>
      </section>
      <footer className="relative border-t border-ivory/10 bg-charcoal px-5 py-10 md:px-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-display text-2xl tracking-[0.12em] text-ivory">{site.name}</p>
            <p className="label-caps mt-1 text-[0.6rem] text-copper">Fire Kitchen</p>
          </div>
          <div className="grid gap-1 text-sm text-ash md:text-right">
            <p>{site.contact.address}</p>
            <p>
              <a href={site.contact.phoneHref} className="hover:text-ivory">
                {site.contact.phone}
              </a>{" "}
              · {site.hoursSummary} · {site.closedNote}
            </p>
            <p className="text-xs text-ash">A fictional restaurant. Concept & site demo.</p>
          </div>
        </div>
      </footer>
    </>
  );
}
