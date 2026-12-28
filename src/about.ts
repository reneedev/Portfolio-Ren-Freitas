import aboutTextPt from "../SOBRE/SOBRE MIM.txt?raw";
import aboutTextEn from "../SOBRE/SOBRE MIM - EN.txt?raw";
import type { Language } from "./translations";

const portraits = import.meta.glob<string>(
  "../SOBRE/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}",
  { eager: true, query: "?url", import: "default" }
);

export const aboutPortrait = Object.entries(portraits)
  .sort(([a], [b]) => a.localeCompare(b, "pt-BR", { numeric: true }))[0]?.[1];

function splitParagraphs(text: string) {
  return text.trim().split(/\r?\n\s*\r?\n/).map((paragraph) => paragraph.trim()).filter(Boolean);
}

export const aboutParagraphs: Record<Language, string[]> = {
  pt: splitParagraphs(aboutTextPt),
  en: splitParagraphs(aboutTextEn),
};
