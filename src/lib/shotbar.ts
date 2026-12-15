/**
 * Sorten für die „Shot-Bar“ auf der Landing Page.
 * Bilder: freigestellte Webshop-Packshots (public/brand/shots).
 * Texte/Prozente aus den Produktseiten von shop.gschpusi.com (Stand 12/2026).
 */
export type ShotFlavor = {
  id: string;
  name: string;
  abv: string;
  tagline: string;
  accent: string;
  img: string;
  shopUrl: string;
};

const SHOP = "https://shop.gschpusi.com/products/";

export const SHOT_FLAVORS: ShotFlavor[] = [
  {
    id: "sauer",
    name: "Sauer",
    abv: "16 % vol",
    tagline: "Saurer Apfel, der richtig reinkickt. Erst sauer, dann süß.",
    accent: "#9BE22F",
    img: "/brand/shots/sauer.webp",
    shopUrl: `${SHOP}gschpusi-sauer-25er`,
  },
  {
    id: "ice",
    name: "Ice",
    abv: "20 % vol",
    tagline: "Schmeckt wie ein Eisbonbon – nur mit Wirkung.",
    accent: "#38B6FF",
    img: "/brand/shots/ice.webp",
    shopUrl: `${SHOP}gschpusi-ice-25er`,
  },
  {
    id: "sahne",
    name: "Sahne",
    abv: "17 % vol",
    tagline: "Cremig, süß – der Liebling jeder ShotRace-Runde.",
    accent: "#F08A2C",
    img: "/brand/shots/sahne.webp",
    shopUrl: `${SHOP}gschpusi-sahne-25er`,
  },
  {
    id: "kirsch",
    name: "Kirsch",
    abv: "20 % vol",
    tagline: "Der Klassiker. Gschpusi spendieren, Bussi kassieren.",
    accent: "#E8283C",
    img: "/brand/shots/kirsch.webp",
    shopUrl: `${SHOP}gschpusi-kirsch-25er`,
  },
  {
    id: "feige",
    name: "Feige",
    abv: "17 % vol",
    tagline: "Der Geheimtipp – rund, süß und weich.",
    accent: "#A77BE0",
    img: "/brand/shots/feige.webp",
    shopUrl: `${SHOP}gschpusi-feige-25er`,
  },
  {
    id: "krauter",
    name: "Kräuter",
    abv: "30 % vol",
    tagline: "Der Kräftige im Team – würzig, herb, nach Omas Art.",
    accent: "#D9A93A",
    img: "/brand/shots/krauter.webp",
    shopUrl: `${SHOP}gschpusi-krauter-25er`,
  },
];
