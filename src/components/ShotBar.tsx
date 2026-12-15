"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { SHOT_FLAVORS } from "@/lib/shotbar";

/**
 * „Shot-Bar“: die echten Gschpusi-Fläschchen nebeneinander auf einem
 * beleuchteten Barregal. Seitlich wischen, antippen → Fläschchen hebt sich
 * ins Spotlight, darunter Sorte, Prozente, Kurztext und Link in den Shop.
 */
export function ShotBar() {
  const [active, setActive] = useState(0);
  const sel = SHOT_FLAVORS[active];

  return (
    <section aria-label="Die Shot-Bar">
      <div
        className="relative -mx-5 overflow-hidden"
        style={{
          background: `radial-gradient(60% 70% at 50% 35%, ${sel.accent}26, transparent 70%)`,
          transition: "background 0.4s ease",
        }}
      >
        {/* Regal: horizontal wischbar */}
        <div
          className="flex snap-x snap-mandatory items-end gap-5 overflow-x-auto px-8 pb-0 pt-12 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="radiogroup"
          aria-label="Sorte wählen"
        >
          {SHOT_FLAVORS.map((f, i) => {
            const on = i === active;
            return (
              <button
                key={f.id}
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={`Gschpusi ${f.name}`}
                onClick={() => setActive(i)}
                className="shot-swing group relative shrink-0 snap-center focus:outline-none"
                style={{ width: 52, height: 164 }}
              >
                {/* Spotlight-Kegel */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute -top-8 left-1/2 h-[190px] w-[90px] -translate-x-1/2 transition-opacity duration-300"
                  style={{
                    opacity: on ? 1 : 0,
                    background: `linear-gradient(180deg, ${f.accent}55, transparent 85%)`,
                    clipPath: "polygon(40% 0, 60% 0, 100% 100%, 0 100%)",
                  }}
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={f.img}
                  alt=""
                  width={52}
                  height={163}
                  draggable={false}
                  className="relative mx-auto h-[163px] w-[52px] select-none transition-[transform,filter] duration-300 ease-out"
                  style={{
                    transform: on ? "translateY(-14px) scale(1.12) rotate(-3deg)" : "none",
                    filter: on
                      ? `drop-shadow(0 10px 18px ${f.accent}66)`
                      : "brightness(0.7) saturate(0.85)",
                  }}
                />
                {/* Fokus-Ring für Tastatur */}
                <span className="pointer-events-none absolute inset-x-0 -bottom-1 mx-auto h-[3px] w-8 rounded-full bg-creme opacity-0 group-focus-visible:opacity-100" />
              </button>
            );
          })}
          {/* Abstand rechts, damit das letzte Fläschchen in die Mitte snappen kann */}
          <span aria-hidden className="w-3 shrink-0" />
        </div>

        {/* Regalbrett mit LED-Leiste */}
        <div className="relative h-3 bg-gradient-to-b from-[#3A1D25] to-[#1E0E13] shadow-[0_8px_18px_rgba(0,0,0,0.6)]">
          <div
            className="absolute inset-x-0 -bottom-[2px] h-[2px]"
            style={{ background: sel.accent, boxShadow: `0 0 14px 2px ${sel.accent}`, transition: "all 0.4s ease" }}
          />
        </div>
      </div>

      {/* Detailkarte */}
      <div className="card mt-5 p-4" aria-live="polite">
        <div className="flex items-baseline justify-between gap-3">
          <div className="text-xl font-extrabold text-creme">
            Gschpusi <span style={{ color: sel.accent }}>{sel.name}</span>
          </div>
          <div className="shrink-0 text-xs font-bold text-muted">{sel.abv} · 2 cl</div>
        </div>
        <p className="mt-1.5 min-h-[40px] text-sm text-muted">{sel.tagline}</p>
        <a
          href={sel.shopUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-bussi no-underline"
        >
          25er-Karton im Shop <ArrowRight size={15} />
        </a>
      </div>
      <p className="mt-2 text-center text-[11px] text-muted">Wischen · antippen zum Anschauen</p>
    </section>
  );
}
