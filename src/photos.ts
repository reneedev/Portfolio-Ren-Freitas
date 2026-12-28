import info from "./photos/info.json";

// Lê automaticamente todas as fotos e GIFs da pasta src/photos.
// Para adicionar uma foto: coloque o arquivo na pasta. Só isso.
// A ordem segue o nome do arquivo (01-..., 02-..., 10-...).
// Legenda e texto alternativo são opcionais, em src/photos/info.json.

type PhotoInfo = { alt?: string; caption?: string };
const meta = info as Record<string, PhotoInfo>;

const files = import.meta.glob<string>(
  "./photos/*.{webp,jpg,jpeg,png,avif,gif,WEBP,JPG,JPEG,PNG,AVIF,GIF}",
  { eager: true, query: "?url", import: "default" }
);

// "07-moda-azul.webp" -> "Moda azul"
function titleFromFilename(name: string) {
  const base = name
    .replace(/\.[^.]+$/, "")
    .replace(/^[\d\s._-]+/, "")
    .replace(/[-_]+/g, " ")
    .trim();
  return base ? base.charAt(0).toUpperCase() + base.slice(1) : "Fotografia";
}

export type Photo = { src: string; alt: string; caption: string; number: string };

export const photos: Photo[] = Object.entries(files)
  .map(([path, src]) => ({ file: path.split("/").pop() as string, src }))
  .sort((a, b) => a.file.localeCompare(b.file, "pt-BR", { numeric: true }))
  .map(({ file, src }, index) => {
    const title = titleFromFilename(file);
    const m = meta[file] ?? {};
    const caption = m.caption ?? title;
    return {
      src,
      alt: m.alt ?? caption,
      caption,
      number: String(index + 1).padStart(2, "0"),
    };
  });
