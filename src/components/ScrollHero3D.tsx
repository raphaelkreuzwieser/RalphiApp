"use client";

import { useEffect, useRef } from "react";
import { LOGOS } from "@/lib/assets";
import { formatSeconds } from "@/lib/format";

/**
 * Scroll-gesteuerter 3D-Hero für die Landing Page.
 *
 * Reines CSS-3D (perspective + preserve-3d), keine WebGL-Library:
 * Die "Kamera" fliegt beim Scrollen von oben über die Bar an das
 * Shotrace Pack heran, dann laufen die Shots leer, das LED-Display
 * zählt mit – und am Ende steht der aktuelle Europarekord.
 *
 * Hinweis: Kein `position: sticky`, weil der PhoneFrame `overflow-hidden`
 * hat. Die Bühne wird stattdessen per transform im Viewport gehalten.
 */

const GLASSES = 5;
const FALLBACK_TIME = 3.42;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** Fortschritt von p innerhalb [a, b], 0..1 */
const range = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const CAPTIONS: { from: number; to: number; text: string; sub?: string }[] = [
  { from: 0.0, to: 0.16, text: "Die Bar ist offen.", sub: "Scroll runter ↓" },
  { from: 0.2, to: 0.36, text: "5 Shots. Ein Display.", sub: "Elektronische Zeitmessung" },
  { from: 0.42, to: 0.78, text: "Exen!", sub: "Jede Hundertstel zählt" },
];

export function ScrollHero3D({ record }: { record: number | null }) {
  const target = record ?? FALLBACK_TIME;

  const sectionRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const ledRef = useRef<HTMLSpanElement>(null);
  const liquidRefs = useRef<(HTMLDivElement | null)[]>([]);
  const captionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const finaleRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const world = worldRef.current;
    if (!section || !stage || !world) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = -1;

    const render = () => {
      raf = 0;
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight;
      const travel = Math.max(1, rect.height - vh);
      const scrolled = clamp(-rect.top, 0, travel);
      const p = reduced ? 1 : scrolled / travel;

      // Bühne im Viewport halten (Ersatz für sticky)
      stage.style.transform = `translate3d(0, ${scrolled}px, 0)`;
      if (Math.abs(p - last) < 0.0005) return;
      last = p;

      // 1) Kamera-Anflug 0 → 0.4, danach leichter Push-in
      const fly = ease(range(p, 0, 0.4));
      const push = ease(range(p, 0.4, 0.85));
      const rx = lerp(58, 6, fly);
      const ry = lerp(-38, 0, fly) + lerp(0, 0, push);
      const tz = lerp(-750, 0, fly) + lerp(0, 160, push);
      const ty = lerp(140, 0, fly);
      // Logo macht Platz, sobald das Neon-Schild der Bar ins Bild kommt
      if (logoRef.current) logoRef.current.style.opacity = String(1 - range(p, 0.18, 0.32));
      world.style.transform = `translate3d(0, ${ty}px, ${tz}px) rotateX(${-rx}deg) rotateY(${ry}deg)`;

      // 2) Race 0.42 → 0.85: LED zählt hoch, Gläser laufen nacheinander leer
      const race = range(p, 0.42, 0.85);
      if (ledRef.current) {
        ledRef.current.textContent = formatSeconds(target * race, { withUnit: false });
      }
      liquidRefs.current.forEach((el, i) => {
        if (!el) return;
        const t = range(race, i / GLASSES, (i + 1) / GLASSES);
        el.style.transform = `scaleY(${1 - ease(t)})`;
      });

      // 3) Captions
      captionRefs.current.forEach((el, i) => {
        if (!el) return;
        const c = CAPTIONS[i];
        const fadeIn = range(p, c.from, c.from + 0.04);
        const fadeOut = 1 - range(p, c.to - 0.04, c.to);
        const o = c.from === 0 ? fadeOut : Math.min(fadeIn, fadeOut);
        el.style.opacity = String(o);
        el.style.transform = `translate3d(0, ${(1 - o) * 14}px, 0)`;
      });

      // 4) Finale
      const fin = ease(range(p, 0.86, 0.96));
      if (finaleRef.current) {
        finaleRef.current.style.opacity = String(fin);
        finaleRef.current.style.transform = `scale(${lerp(0.85, 1, fin)})`;
      }
      if (glowRef.current) {
        // Licht wird während des Rennens und im Finale heller
        glowRef.current.style.opacity = String(lerp(0.4, 1, Math.max(race > 0 ? 0.6 : 0, fin)));
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(render);
    };
    render();
    // capture: true → fängt auch Scroll-Events innerer Scroll-Container
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll, { capture: true });
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [target]);

  return (
    <div
      ref={sectionRef}
      className="relative h-[420vh] motion-reduce:h-[100dvh]"
      aria-label="Shotrace – Europarekord"
    >
      <div
        ref={stageRef}
        className="absolute inset-x-0 top-0 h-[100dvh] overflow-hidden will-change-transform"
        style={{ perspective: "760px", perspectiveOrigin: "50% 42%" }}
      >
        {/* Raum-Licht */}
        <div
          ref={glowRef}
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(60% 45% at 50% 45%, rgba(232,40,60,0.35), transparent 70%), radial-gradient(40% 30% at 50% 60%, rgba(255,179,71,0.18), transparent 70%)",
          }}
        />

        {/* Logo oben – blendet beim Anflug aus, dann übernimmt das Bar-Schild */}
        <div ref={logoRef} className="absolute inset-x-0 top-6 z-20 flex justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={LOGOS.shotrace} alt="Gschpusi Shot Race" className="w-[190px] drop-shadow-[0_4px_20px_rgba(0,0,0,0.6)]" />
        </div>

        {/* 3D-Welt */}
        <div className="absolute left-1/2 top-[52%] h-0 w-0" style={{ transformStyle: "preserve-3d" }}>
          <div ref={worldRef} className="absolute h-0 w-0 will-change-transform" style={{ transformStyle: "preserve-3d" }}>
            {/* Bartheke (Boden) */}
            <div
              className="absolute"
              style={{
                width: 900,
                height: 900,
                left: -450,
                top: -450,
                transform: "translateY(40px) rotateX(90deg)",
                background:
                  "radial-gradient(closest-side, rgba(46,23,31,0.95), rgba(22,10,14,0) 100%), repeating-linear-gradient(0deg, rgba(232,40,60,0.22) 0 1px, transparent 1px 60px), repeating-linear-gradient(90deg, rgba(232,40,60,0.22) 0 1px, transparent 1px 60px)",
                maskImage: "radial-gradient(closest-side, #000 55%, transparent)",
                WebkitMaskImage: "radial-gradient(closest-side, #000 55%, transparent)",
              }}
            />

            {/* Rückwand mit Neon-Schild */}
            <div
              className="absolute flex items-center justify-center"
              style={{ width: 520, height: 300, left: -260, top: -330, transform: "translateZ(-420px)" }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={LOGOS.bar}
                alt=""
                className="w-[360px] opacity-80"
                style={{ filter: "drop-shadow(0 0 10px #E8283C) drop-shadow(0 0 26px #E8283C)" }}
              />
            </div>

            {/* Bokeh-Lichter in der Tiefe */}
            {[
              [-300, -200, -600, "#E8283C", 120],
              [260, -160, -700, "#FFB347", 90],
              [-180, -60, -900, "#FF8FA3", 140],
              [340, 20, -500, "#E8283C", 70],
            ].map(([x, y, z, c, s], i) => (
              <div
                key={i}
                className="absolute rounded-full"
                style={{
                  width: s as number,
                  height: s as number,
                  left: -(s as number) / 2,
                  top: -(s as number) / 2,
                  transform: `translate3d(${x}px, ${y}px, ${z}px)`,
                  background: `radial-gradient(circle, ${c}, transparent 70%)`,
                  opacity: 0.45,
                  filter: "blur(6px)",
                }}
              />
            ))}

            {/* Shotrace Pack: Display-Panel */}
            <div
              className="absolute flex flex-col items-center justify-center rounded-2xl border border-line"
              style={{
                width: 300,
                height: 96,
                left: -150,
                top: -150,
                transform: "translateZ(-70px)",
                background: "linear-gradient(180deg, #2E171F, #160A0E)",
                boxShadow: "0 0 0 2px #0C0508, 0 20px 50px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.06)",
              }}
            >
              <div className="text-[9px] font-bold tracking-[0.3em] text-muted">SHOTRACE PACK</div>
              <div className="mt-1 rounded-md bg-[#0C0508] px-4 py-1">
                <span ref={ledRef} className="led text-[40px] leading-none">
                  0,00
                </span>
                <span className="led ml-1 text-lg">s</span>
              </div>
            </div>

            {/* Rack-Leiste */}
            <div
              className="absolute rounded-md"
              style={{
                width: 320,
                height: 14,
                left: -160,
                top: 33,
                transform: "translateZ(0px)",
                background: "linear-gradient(180deg, #42222C, #241218)",
              }}
            />

            {/* Shot-Gläser */}
            {Array.from({ length: GLASSES }).map((_, i) => {
              const x = (i - (GLASSES - 1) / 2) * 58;
              return (
                <div
                  key={i}
                  className="absolute"
                  style={{ width: 42, height: 62, left: x - 21, top: -24, transform: "translateZ(10px)" }}
                >
                  <div
                    className="absolute inset-0"
                    style={{
                      clipPath: "polygon(0 0, 100% 0, 86% 100%, 14% 100%)",
                      background:
                        "linear-gradient(90deg, rgba(255,255,255,0.28), rgba(255,255,255,0.06) 35%, rgba(255,255,255,0.03) 65%, rgba(255,255,255,0.22))",
                    }}
                  >
                    <div
                      ref={(el) => {
                        liquidRefs.current[i] = el;
                      }}
                      className="absolute inset-x-0 bottom-[6px] top-[10px] origin-bottom"
                      style={{
                        background: "linear-gradient(180deg, #FF5A6E, #E8283C 40%, #B01528)",
                        boxShadow: "inset 0 2px 0 rgba(255,255,255,0.35)",
                      }}
                    />
                    {/* Glasboden */}
                    <div className="absolute inset-x-0 bottom-0 h-[6px] bg-white/30" />
                  </div>
                  {/* Rand-Highlight */}
                  <div className="absolute inset-x-0 top-0 h-[3px] rounded-full bg-white/50" />
                </div>
              );
            })}
          </div>
        </div>

        {/* Captions */}
        <div className="pointer-events-none absolute inset-x-0 bottom-[16%] z-20 text-center">
          {CAPTIONS.map((c, i) => (
            <div
              key={i}
              ref={(el) => {
                captionRefs.current[i] = el;
              }}
              className="absolute inset-x-0 bottom-0 px-6"
              style={{ opacity: i === 0 ? 1 : 0 }}
            >
              <div className="text-[30px] font-extrabold leading-tight text-creme drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)]">
                {c.text}
              </div>
              {c.sub && <div className="mt-1 text-sm text-bussi">{c.sub}</div>}
            </div>
          ))}
        </div>

        {/* Finale: Europarekord */}
        <div
          ref={finaleRef}
          className="pointer-events-none absolute inset-x-0 bottom-[12%] z-30 text-center opacity-0"
        >
          <div className="text-[11px] font-bold tracking-[0.2em] text-muted">AKTUELLER EUROPAREKORD</div>
          <div className="led mt-1 text-6xl">{formatSeconds(record)}</div>
          <div className="mt-2 text-[15px] text-bussi">
            {record === null ? "Noch zu haben – hol ihn dir! 🏁" : "Wie schnell bist du? Beweis es. 🏁"}
          </div>
        </div>

        {/* Fade nach unten in den Seiteninhalt */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-b from-transparent to-bg" />
      </div>
    </div>
  );
}
