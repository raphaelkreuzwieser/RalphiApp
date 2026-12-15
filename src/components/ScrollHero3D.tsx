"use client";

import { useEffect, useRef } from "react";
import { LOGOS } from "@/lib/assets";
import { formatSeconds } from "@/lib/format";

/**
 * Scroll-gesteuerter 3D-Hero für die Landing Page – mit dem echten
 * Gschpusi SpeedPad (Produktfoto aus dem Webshop) und ShotRace-Fläschchen.
 *
 * Ablauf beim Scrollen:
 *  1. SpeedPad schwebt frontal im Bild
 *  2. Pad kippt flach auf den Tisch, die ShotRace Shots fliegen ein
 *  3. Flasche landet auf dem Pad, die 5 Lichter gehen an
 *  4. Flasche hoch, ex, zurück aufs Pad – das Display zählt mit
 *  5. Finale: aktueller Europarekord
 *
 * Reines CSS-3D (perspective + preserve-3d), keine WebGL-Library.
 * Kein `position: sticky`, weil der PhoneFrame `overflow-hidden` hat –
 * die Bühne wird per transform im Viewport gehalten.
 */

const FALLBACK_TIME = 3.42;

// Maße des Pads (Seitenverhältnis des Fotos 900 × 835)
const PW = 320;
const PH = Math.round((PW * 835) / 900);
// Positionen im Foto (in %), ausgemessen am Webshop-Bild
const DISPLAY = { l: 40.2, t: 5.3, w: 20.5, h: 8.6 };
const CENTER = { x: 49.6, y: 48.1 };
const LIGHTS = { l: 29.5, t: 86.1, w: 39.7, h: 6.2 };

/** ShotRace-Fläschchen (Farben wie im Shop-Mix) */
const SIDE_BOTTLES = [
  { liquid: "#38B6FF", cap: "#2A7FD4", label: "#BDE6FF" }, // Ice
  { liquid: "#F4F1F6", cap: "#8E5BC9", label: "#D9C6F0" }, // Sahne
  { liquid: "#F08A2C", cap: "#B85A12", label: "#F6C089" }, // Feige
  { liquid: "#E8283C", cap: "#B01528", label: "#F49AA5" }, // Kirsch
];
const HERO_BOTTLE = { liquid: "#5BD62A", cap: "#3FB31C", label: "#D7E83A" }; // Sauer

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const range = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const CAPTIONS: { from: number; to: number; text: string; sub?: string }[] = [
  { from: 0.0, to: 0.13, text: "Das Party-Game mit Zeitmessung.", sub: "Scroll runter ↓" },
  { from: 0.17, to: 0.34, text: "Das SpeedPad.", sub: "Nur mit den original ShotRace Shots" },
  { from: 0.37, to: 0.49, text: "Flasche drauf. Bereit?" },
];

function Bottle({
  liquid,
  cap,
  label,
  liquidRef,
  capRef,
}: {
  liquid: string;
  cap: string;
  label: string;
  liquidRef?: (el: HTMLDivElement | null) => void;
  capRef?: (el: HTMLDivElement | null) => void;
}) {
  // Klarglas-Fläschchen wie die ShotRace Shots: langer Hals, Schraubdeckel,
  // Etikett unten am Bauch.
  return (
    <div className="relative h-[82px] w-[26px]">
      {/* Glas: Hals + Schulter + Bauch */}
      <div className="absolute left-[8.5px] top-[9px] h-[24px] w-[9px] rounded-t-[2px] bg-white/25" />
      <div className="absolute bottom-0 left-0 h-[52px] w-[26px] overflow-hidden rounded-b-[5px] rounded-t-[12px] bg-white/20">
        <div
          ref={liquidRef}
          className="absolute inset-x-0 bottom-0 top-[4px] origin-bottom"
          style={{ background: `linear-gradient(90deg, ${liquid}bb, ${liquid} 45%, ${liquid}aa)` }}
        />
        {/* Etikett */}
        <div
          className="absolute inset-x-0 bottom-[4px] h-[26px] rounded-[2px]"
          style={{ background: `linear-gradient(180deg, ${label}, ${label}dd)` }}
        >
          <div className="mx-auto mt-[4px] h-[7px] w-[7px] rounded-full bg-white/80" />
          <div className="mx-auto mt-[3px] h-[3px] w-[16px] rounded bg-rot" />
          <div className="mx-auto mt-[2px] h-[2px] w-[11px] rounded bg-black/40" />
        </div>
        {/* Glanzkante */}
        <div className="absolute bottom-1 left-[4px] top-2 w-[3px] rounded bg-white/50" />
      </div>
      {/* Schraubdeckel */}
      <div
        ref={capRef}
        className="absolute left-[7px] top-0 h-[11px] w-[12px] rounded-[3px]"
        style={{ background: `linear-gradient(90deg, ${cap}, ${cap}cc)`, boxShadow: "inset 0 -2px 0 rgba(0,0,0,0.2)" }}
      />
    </div>
  );
}

export function ScrollHero3D({ record }: { record: number | null }) {
  const target = record ?? FALLBACK_TIME;

  const sectionRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const padRef = useRef<HTMLDivElement>(null);
  const heroBottleRef = useRef<HTMLDivElement>(null);
  const heroLiquidRef = useRef<HTMLDivElement | null>(null);
  const heroCapRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const contactGlowRef = useRef<HTMLDivElement>(null);
  const sideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const lightRefs = useRef<(HTMLDivElement | null)[]>([]);
  const padLedRef = useRef<HTMLSpanElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const hudLedRef = useRef<HTMLSpanElement>(null);
  const captionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const finaleRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const world = worldRef.current;
    const pad = padRef.current;
    if (!section || !stage || !world || !pad) return;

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

      // 1+2) Pad schwebt frontal und kippt dann flach auf den Tisch
      const tilt = ease(range(p, 0.13, 0.34));
      const float = Math.sin(p * 40) * (1 - tilt) * 6;
      const rx = lerp(8, 58, tilt);
      const rz = lerp(-14, 0, tilt) + (1 - tilt) * p * 30;
      const scale = lerp(0.82, 1.08, tilt);
      // Finale: Pad rückt nach oben und macht Platz für den Rekord
      const push = ease(range(p, 0.82, 0.92));
      const ty = lerp(-10, 0, tilt) + float - lerp(0, 60, push);
      const tz = lerp(0, -80, push);
      world.style.transform = `translate3d(0, ${ty}px, ${tz}px) scale(${scale})`;
      pad.style.transform = `rotateX(${rx}deg) rotateZ(${rz}deg)`;

      // Seiten-Fläschchen fliegen nacheinander ein
      sideRefs.current.forEach((el, i) => {
        if (!el) return;
        const t = easeOut(range(p, 0.24 + i * 0.03, 0.33 + i * 0.03));
        el.style.opacity = String(t > 0 ? 1 : 0);
        el.style.transform = `translate3d(0, 0, ${lerp(380, 0, t)}px) rotateX(-90deg) rotateZ(${lerp(40, 0, t)}deg)`;
      });

      // 3) Haupt-Flasche landet auf dem Pad, dann 4) wie beim echten Lauf:
      //    hoch – Deckel auf – ex – Deckel zu – zurück aufs Pad
      const drop = easeOut(range(p, 0.35, 0.42));
      const up = ease(range(p, 0.5, 0.54));
      const capOff = ease(range(p, 0.54, 0.57));
      const drink = ease(range(p, 0.57, 0.65));
      const unTilt = ease(range(p, 0.65, 0.68));
      const capOn = ease(range(p, 0.68, 0.71));
      const down = ease(range(p, 0.72, 0.78));
      const lift = (1 - drop) * 420 + (up - down) * 110;
      const bottleTilt = (drink - unTilt) * 125;
      if (heroCapRef.current) {
        const off = capOff - capOn;
        heroCapRef.current.style.transform = `translate(${off * 22}px, ${-off * 16}px) rotate(${off * 200}deg)`;
      }
      if (heroBottleRef.current) {
        heroBottleRef.current.style.opacity = String(drop > 0 ? 1 : 0);
        heroBottleRef.current.style.transform = `translate3d(0, 0, ${lift}px) rotateX(-90deg) rotateZ(${bottleTilt}deg)`;
      }
      if (heroLiquidRef.current) {
        heroLiquidRef.current.style.transform = `scaleY(${1 - drink})`;
      }
      if (contactGlowRef.current) {
        contactGlowRef.current.style.opacity = String(range(p, 0.5, 0.52));
      }
      if (shadowRef.current) {
        const onPad = clamp(1 - lift / 160);
        shadowRef.current.style.opacity = String(drop > 0 ? 0.25 + 0.5 * onPad : 0);
      }

      // Die 5 Lichter wie am echten Pad:
      // Flasche steht → rotes Lauflicht (bereit), Flasche hoch → alle grün,
      // leere Flasche zurück → grün blinkend (Zeit steht)
      const chase = Math.floor(p * 220) % 5;
      const blinkOn = Math.floor(p * 140) % 2 === 0;
      lightRefs.current.forEach((el, i) => {
        if (!el) return;
        let color: string | null = null;
        if (p >= 0.42 && p < 0.5) color = i === chase ? "#E8283C" : null;
        else if (p >= 0.5 && p < 0.78) color = "#3BE36B";
        else if (p >= 0.78) color = p > 0.88 || blinkOn ? "#3BE36B" : null;
        el.style.background = color ?? "transparent";
        el.style.boxShadow = color ? `0 0 10px ${color}` : "none";
      });

      // Zeit läuft, solange die Flasche vom Pad ist
      const race = range(p, 0.5, 0.78);
      const time = formatSeconds(target * race, { withUnit: false });
      if (padLedRef.current) padLedRef.current.textContent = time;
      if (hudLedRef.current) hudLedRef.current.textContent = `${time} s`;
      if (hudRef.current) {
        const o = Math.min(range(p, 0.49, 0.52), 1 - range(p, 0.84, 0.87));
        hudRef.current.style.opacity = String(o);
      }

      // Captions
      captionRefs.current.forEach((el, i) => {
        if (!el) return;
        const c = CAPTIONS[i];
        const fadeIn = range(p, c.from, c.from + 0.03);
        const fadeOut = 1 - range(p, c.to - 0.03, c.to);
        const o = c.from === 0 ? fadeOut : Math.min(fadeIn, fadeOut);
        el.style.opacity = String(o);
        el.style.transform = `translate3d(0, ${(1 - o) * 14}px, 0)`;
      });

      // 5) Finale
      const fin = ease(range(p, 0.87, 0.96));
      if (finaleRef.current) {
        finaleRef.current.style.opacity = String(fin);
        finaleRef.current.style.transform = `scale(${lerp(0.85, 1, fin)})`;
      }
      if (glowRef.current) {
        glowRef.current.style.opacity = String(lerp(0.45, 1, Math.max(race > 0 ? 0.7 : 0, fin)));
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

  const cx = (CENTER.x / 100) * PW;
  const cy = (CENTER.y / 100) * PH;

  return (
    <div
      ref={sectionRef}
      className="relative h-[460vh] motion-reduce:h-[100dvh]"
      aria-label="Gschpusi Shot Race – SpeedPad und Europarekord"
    >
      <div
        ref={stageRef}
        className="absolute inset-x-0 top-0 h-[100dvh] overflow-hidden will-change-transform"
        style={{ perspective: "800px", perspectiveOrigin: "50% 35%" }}
      >
        {/* Raum-Licht in Pad-Orange und Gschpusi-Rot */}
        <div
          ref={glowRef}
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(55% 40% at 50% 48%, rgba(255,90,31,0.38), transparent 70%), radial-gradient(70% 50% at 50% 70%, rgba(232,40,60,0.25), transparent 75%)",
          }}
        />

        {/* Logo */}
        <div className="absolute inset-x-0 top-5 z-20 flex justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={LOGOS.shotrace}
            alt="Gschpusi Shot Race"
            className="w-[170px] drop-shadow-[0_4px_20px_rgba(0,0,0,0.6)]"
          />
        </div>

        {/* 3D-Welt */}
        <div className="absolute left-1/2 top-[44%] h-0 w-0" style={{ transformStyle: "preserve-3d" }}>
          <div ref={worldRef} className="absolute h-0 w-0 will-change-transform" style={{ transformStyle: "preserve-3d" }}>
            <div
              ref={padRef}
              className="absolute will-change-transform"
              style={{ width: PW, height: PH, left: -PW / 2, top: -PH / 2, transformStyle: "preserve-3d" }}
            >
              {/* Tisch */}
              <div
                className="absolute"
                style={{
                  width: 1000,
                  height: 1000,
                  left: PW / 2 - 500,
                  top: PH / 2 - 500,
                  transform: "translateZ(-2px)",
                  background:
                    "repeating-linear-gradient(0deg, rgba(255,90,31,0.16) 0 1px, transparent 1px 50px), repeating-linear-gradient(90deg, rgba(255,90,31,0.16) 0 1px, transparent 1px 50px)",
                  maskImage: "radial-gradient(closest-side, #000 35%, transparent)",
                  WebkitMaskImage: "radial-gradient(closest-side, #000 35%, transparent)",
                }}
              />

              {/* Das echte SpeedPad (Webshop-Foto) */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/speedpad.webp"
                alt="Gschpusi SpeedPad für ShotRace"
                width={PW}
                height={PH}
                className="absolute inset-0 h-full w-full select-none"
                style={{ filter: "drop-shadow(0 18px 30px rgba(0,0,0,0.55))" }}
                draggable={false}
              />

              {/* Display – zählt live mit */}
              <div
                className="absolute flex items-center justify-center rounded-[3px] bg-[#0C0508]"
                style={{
                  left: `${DISPLAY.l}%`,
                  top: `${DISPLAY.t}%`,
                  width: `${DISPLAY.w}%`,
                  height: `${DISPLAY.h}%`,
                  transform: "translateZ(1px)",
                }}
              >
                {/* Echtes Pad: rote 7-Segment-Anzeige (App-Zeiten bleiben Gold) */}
                <span
                  ref={padLedRef}
                  className="font-mono text-[19px] font-extrabold leading-none tabular-nums"
                  style={{ color: "#FF3B30", textShadow: "0 0 8px rgba(255,59,48,0.8)" }}
                >
                  0,00
                </span>
              </div>

              {/* Die 5 Lichter unten */}
              <div
                className="absolute flex gap-[4%] px-[2%] py-[1.2%]"
                style={{
                  left: `${LIGHTS.l}%`,
                  top: `${LIGHTS.t}%`,
                  width: `${LIGHTS.w}%`,
                  height: `${LIGHTS.h}%`,
                  transform: "translateZ(1px)",
                }}
              >
                {Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    ref={(el) => {
                      lightRefs.current[i] = el;
                    }}
                    className="flex-1 rounded-[2px]"
                  />
                ))}
              </div>

              {/* Kontaktpunkte leuchten grün, sobald die Flasche gehoben wird */}
              <div
                ref={contactGlowRef}
                className="absolute rounded-full opacity-0"
                style={{
                  width: 70,
                  height: 70,
                  left: cx - 35,
                  top: cy - 35,
                  transform: "translateZ(1px)",
                  background: "radial-gradient(closest-side, rgba(120,255,150,1), rgba(59,227,107,0.6) 45%, transparent)",
                }}
              />

              {/* Schatten der Flasche */}
              <div
                ref={shadowRef}
                className="absolute rounded-full opacity-0"
                style={{
                  width: 40,
                  height: 40,
                  left: cx - 20,
                  top: cy - 20,
                  transform: "translateZ(1px)",
                  background: "radial-gradient(closest-side, rgba(0,0,0,0.8), transparent)",
                }}
              />

              {/* Haupt-Flasche (Sauer) auf dem Kontaktpunkt */}
              <div
                ref={heroBottleRef}
                className="absolute opacity-0"
                style={{
                  left: cx - 13,
                  top: cy - 82,
                  transformOrigin: "50% 100%",
                  transformStyle: "preserve-3d",
                }}
              >
                <Bottle
                  {...HERO_BOTTLE}
                  liquidRef={(el) => {
                    heroLiquidRef.current = el;
                  }}
                  capRef={(el) => {
                    heroCapRef.current = el;
                  }}
                />
              </div>

              {/* Weitere ShotRace Shots vor dem Pad */}
              {SIDE_BOTTLES.map((b, i) => (
                <div
                  key={i}
                  ref={(el) => {
                    sideRefs.current[i] = el;
                  }}
                  className="absolute opacity-0"
                  style={{
                    left: PW / 2 - 13 + (i - 1.5) * 44,
                    top: PH + 26 - 82,
                    transformOrigin: "50% 100%",
                  }}
                >
                  <Bottle {...b} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Captions */}
        <div className="pointer-events-none absolute inset-x-0 bottom-[9%] z-20 text-center">
          {CAPTIONS.map((c, i) => (
            <div
              key={i}
              ref={(el) => {
                captionRefs.current[i] = el;
              }}
              className="absolute inset-x-0 bottom-0 px-6"
              style={{ opacity: i === 0 ? 1 : 0 }}
            >
              <div className="text-[28px] font-extrabold leading-tight text-creme drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)]">
                {c.text}
              </div>
              {c.sub && <div className="mt-1 text-sm text-bussi">{c.sub}</div>}
            </div>
          ))}
        </div>

        {/* Live-Zeit während des Laufs */}
        <div ref={hudRef} className="pointer-events-none absolute inset-x-0 bottom-[7%] z-20 text-center opacity-0">
          <div className="text-[26px] font-extrabold text-creme drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)]">
            Auf, ex, zu – zurück aufs Pad!
          </div>
          <span ref={hudLedRef} className="led mt-1 block text-5xl">
            0,00 s
          </span>
        </div>

        {/* Finale: Europarekord */}
        <div ref={finaleRef} className="pointer-events-none absolute inset-x-0 bottom-[8%] z-30 text-center opacity-0">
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
