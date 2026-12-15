import Link from "next/link";
import { Trophy, ArrowRight } from "lucide-react";
import { LOGOS, EXTERNAL_LINKS, AGE_NOTICE } from "@/lib/assets";
import { Card, Btn, SectionTitle } from "@/components/ui";
import { LedTime } from "@/components/LedTime";
import { ScrollHero3D } from "@/components/ScrollHero3D";
import { ShotBar } from "@/components/ShotBar";
import { getRanking } from "@/lib/data";

export const dynamic = "force-dynamic";

const STEPS = [
  { emoji: "📦", title: "Pack besorgen", text: "Hol dir das Shotrace Pack mit elektronischer Zeitmessung." },
  { emoji: "🎬", title: "Kamera an", text: "Film deinen Lauf – die Zeit läuft am LED-Display mit." },
  { emoji: "🏁", title: "Trinken & Zeit stoppen", text: "So schnell wie möglich – das Display zeigt deine Zeit." },
  { emoji: "⬆️", title: "Hochladen", text: "Video + Zeit einreichen. Das Gschpusi-Team prüft alles." },
  { emoji: "🏆", title: "Ab ins Ranking", text: "Freigegeben? Dann stehst du im offiziellen Ranking." },
];

export default async function LandingPage() {
  const rows = await getRanking();
  const europaRekord: number | null = rows.length ? rows[0].time_seconds : null;
  const topRows = rows.slice(0, 5);

  return (
    <div>
      {/* Hero: scroll-gesteuerte 3D-Fahrt über die Bar bis zum Europarekord */}
      <ScrollHero3D record={europaRekord} />

      <div className="px-5 pb-10">
      <div className="text-center">
        <div className="mt-7 flex flex-col gap-2.5">
          <Link href="/registrieren">
            <Btn className="w-full">
              Registrieren <ArrowRight size={16} />
            </Btn>
          </Link>
          <Link href="/race">
            <Btn kind="ghost" className="w-full">
              App öffnen
            </Btn>
          </Link>
        </div>
      </div>

      {/* Shot-Bar: die echten Fläschchen zum Durchwischen */}
      <SectionTitle>Die Shot-Bar</SectionTitle>
      <ShotBar />

      {/* So funktioniert's */}
      <SectionTitle>So funktioniert&apos;s</SectionTitle>
      <div className="flex flex-col gap-2.5">
        {STEPS.map((s, i) => (
          <Card key={i} className="flex items-start gap-3">
            <div className="text-2xl">{s.emoji}</div>
            <div>
              <div className="font-bold text-creme">
                {i + 1}. {s.title}
              </div>
              <div className="text-[13px] text-muted">{s.text}</div>
            </div>
          </Card>
        ))}
      </div>

      {/* Öffentliches Ranking (read-only) */}
      <SectionTitle>Öffentliches Ranking</SectionTitle>
      {topRows.length === 0 ? (
        <Card className="flex items-center gap-3">
          <Trophy size={20} className="text-gold" />
          <div className="text-sm text-muted">
            Noch keine freigegebenen Zeiten – wird live, sobald die ersten Läufe durch sind.
          </div>
        </Card>
      ) : (
        topRows.map((row, i) => (
          <Card
            key={row.id}
            className={`mb-2 flex items-center gap-3 ${i === 0 ? "!border-gold" : ""}`}
          >
            <div
              className={`min-w-[34px] text-center font-extrabold ${
                i < 3 ? "text-[22px]" : "text-[15px]"
              } ${i === 0 ? "text-gold" : "text-creme"}`}
            >
              {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : i + 1}
            </div>
            <div className="flex-1 text-sm font-bold text-creme">@{row.username}</div>
            <LedTime seconds={row.time_seconds} size="sm" className="text-lg" />
          </Card>
        ))
      )}

      {/* App-Store-Badges (Platzhalter) */}
      <SectionTitle>Bald als App</SectionTitle>
      <div className="flex gap-2.5">
        {["App Store", "Google Play"].map((store) => (
          <div
            key={store}
            className="flex flex-1 flex-col items-center rounded-xl border border-line bg-panel2 px-3 py-3 text-center"
          >
            <div className="text-sm font-bold text-creme">{store}</div>
            <div className="text-[11px] text-muted">Bald verfügbar</div>
          </div>
        ))}
      </div>

      {/* Links */}
      <div className="mt-6 flex gap-2.5">
        <a
          href={EXTERNAL_LINKS.website}
          target="_blank"
          rel="noreferrer"
          className="flex-1 rounded-xl border border-line bg-panel px-3 py-2.5 text-center text-sm font-bold text-creme no-underline"
        >
          gschpusi.com
        </a>
        <a
          href={EXTERNAL_LINKS.shop}
          target="_blank"
          rel="noreferrer"
          className="flex-1 rounded-xl border border-line bg-panel px-3 py-2.5 text-center text-sm font-bold text-creme no-underline"
        >
          Shop
        </a>
      </div>

      {/* Footer */}
      <div className="mt-8 text-center text-[11px] text-muted">
        {AGE_NOTICE}
        <br />
        Party-Shot GmbH, Thalheim bei Wels ·{" "}
        <Link href="/datenschutz" className="underline">
          Datenschutz
        </Link>{" "}
        ·{" "}
        <Link href="/impressum" className="underline">
          Impressum
        </Link>{" "}
        ·{" "}
        <Link href="/agb" className="underline">
          AGB
        </Link>
      </div>
      </div>
    </div>
  );
}
