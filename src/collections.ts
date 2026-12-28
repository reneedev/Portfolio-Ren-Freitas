import { photos as existingPhotos, type Photo } from "./photos";

type Asset = { src: string; file: string; caption: string; alt: string };

function titleFromFilename(file: string) {
  const title = file
    .replace(/\.[^.]+$/, "")
    .replace(/^[\d\s._-]+/, "")
    .replace(/[-_]+/g, " ")
    .trim();
  return title ? title.charAt(0).toUpperCase() + title.slice(1) : "Fotografia";
}

function assetsFromGlob(files: Record<string, string>): Asset[] {
  return Object.entries(files)
    .map(([path, src]) => {
      const file = path.split("/").pop() ?? "Fotografia";
      const caption = titleFromFilename(file);
      return { src, file, caption, alt: caption };
    })
    .sort((a, b) => {
      const numberA = /^(\d+)/.exec(a.file)?.[1];
      const numberB = /^(\d+)/.exec(b.file)?.[1];
      if (numberA && numberB && Number(numberA) !== Number(numberB)) return Number(numberA) - Number(numberB);
      if (numberA && !numberB) return -1;
      if (!numberA && numberB) return 1;
      return a.file.localeCompare(b.file, "pt-BR", { numeric: true });
    });
}

function isOriginalOfOptimizedAsset(path: string) {
  const normalized = path.replace(/\\/g, "/").toLocaleLowerCase("pt-BR");
  return ["skate paris 5.jpg", "fotos renata/3.jpg", "0 - claridades/img_0842.jpg"].some((suffix) =>
    normalized.endsWith(suffix)
  );
}

const selectedFiles = import.meta.glob<string>(
  [
    "../novas-fotos/Selecionadas/home/*.{jpg,jpeg,png,webp,avif,gif,JPG,JPEG,PNG,WEBP,AVIF,GIF}",
    "!../novas-fotos/Selecionadas/home/skate paris 5.jpg",
  ],
  { eager: true, query: "?url", import: "default" }
);

const carouselFiles = import.meta.glob<string>(
  [
    "../novas-fotos/Selecionadas/carrossel/*.{jpg,jpeg,png,webp,avif,gif,JPG,JPEG,PNG,WEBP,AVIF,GIF}",
    "!../novas-fotos/Selecionadas/carrossel/skate paris 5.jpg",
  ],
  { eager: true, query: "?url", import: "default" }
);

const seriesFiles = import.meta.glob<string>(
  [
    "../novas-fotos/Series selecionadas/**/*.{jpg,jpeg,png,webp,avif,gif,JPG,JPEG,PNG,WEBP,AVIF,GIF}",
    "!../novas-fotos/Series selecionadas/fotos renata/3.jpg",
    "!../novas-fotos/Series selecionadas/0 - Claridades/IMG_0842.JPG",
  ],
  { eager: true, query: "?url", import: "default" }
);

const videoFiles = import.meta.glob<string>(
  [
    "../novas-fotos/VIDEOS/*.{mp4,webm,mov,m4v,MP4,WEBM,MOV,M4V}",
    "!../novas-fotos/VIDEOS/C0180.MP4",
    "!../novas-fotos/VIDEOS/APOTEOSY - YO TE QUIERO.mp4",
  ],
  { eager: true, query: "?url", import: "default" }
);

const browserReadyVideos = import.meta.glob<string>(
  "./videos/*.{mp4,webm,mov,m4v,MP4,WEBM,MOV,M4V}",
  { eager: true, query: "?url", import: "default" }
);

const selectedAssets = assetsFromGlob(
  Object.fromEntries(Object.entries(selectedFiles).filter(([path]) => !isOriginalOfOptimizedAsset(path)))
);
const carouselAssets = assetsFromGlob(
  Object.fromEntries(Object.entries(carouselFiles).filter(([path]) => !isOriginalOfOptimizedAsset(path)))
);
const existingByFile = new Map(existingPhotos.map((photo) => [photo.src.split("/").pop(), photo]));

function toPhoto(asset: Asset, index: number): Photo {
  const existing = existingByFile.get(asset.file);
  return {
    ...asset,
    alt: existing?.alt ?? asset.alt,
    caption: existing?.caption ?? asset.caption,
    number: String(index + 1).padStart(2, "0"),
  };
}

export const carouselSelectedPhotos: Photo[] = carouselAssets.map(toPhoto);

const carouselFileNames = new Set(carouselAssets.map((asset) => asset.file.toLocaleLowerCase("pt-BR")));
const homeOnlyAssets = selectedAssets.filter((asset) => !carouselFileNames.has(asset.file.toLocaleLowerCase("pt-BR")));
const repeatedAssets = selectedAssets.filter((asset) => carouselFileNames.has(asset.file.toLocaleLowerCase("pt-BR")));
const mixedHomeAssets = [...homeOnlyAssets];
const middleStart = Math.floor(homeOnlyAssets.length * 0.2);
const middleEnd = Math.ceil(homeOnlyAssets.length * 0.8);
repeatedAssets.forEach((asset, index) => {
  const spread = middleStart + Math.round(((index + 1) * (middleEnd - middleStart)) / (repeatedAssets.length + 1));
  mixedHomeAssets.splice(Math.min(spread + index, mixedHomeAssets.length), 0, asset);
});
export const selectedPhotos: Photo[] = mixedHomeAssets.map(toPhoto);

const groupedSeries = new Map<string, Asset[]>();
for (const [path, src] of Object.entries(seriesFiles).filter(([path]) => !isOriginalOfOptimizedAsset(path))) {
  const relative = path.replace(/^.*Series selecionadas\//, "");
  const [folder, ...rest] = relative.split("/");
  if (!folder || rest.length === 0) continue;
  const file = rest.join("/");
  const caption = titleFromFilename(file);
  const assets = groupedSeries.get(folder) ?? [];
  assets.push({ src, file, caption, alt: caption });
  groupedSeries.set(folder, assets);
}

export type PhotoSeries = { name: string; photos: Photo[] };

export const photoSeries: PhotoSeries[] = [...groupedSeries.entries()]
  .sort(([a], [b]) => {
    const numberA = /^(\d+)\s*[-.]/.exec(a)?.[1];
    const numberB = /^(\d+)\s*[-.]/.exec(b)?.[1];
    if (numberA && numberB) return Number(numberA) - Number(numberB);
    if (numberA) return -1;
    if (numberB) return 1;
    return a.localeCompare(b, "pt-BR", { numeric: true });
  })
  .map(([name, assets]) => ({
    name: name.replace(/^\d+\s*[-.]\s*/, "").replace(/[-_]+/g, " "),
    photos: assets
      .sort((a, b) => a.file.localeCompare(b.file, "pt-BR", { numeric: true }))
      .map((asset, index) => ({ ...asset, number: String(index + 1).padStart(2, "0") })),
  }))
  .filter((series) => series.photos.length > 0);

const seriesHighlights = photoSeries
  .map((series) => series.photos[0])
  .filter((photo): photo is Photo => Boolean(photo));
const dsc04741 = photoSeries
  .flatMap((series) => series.photos)
  .find((photo) => /(?:^|\/)DSC04741\.(?:jpe?g|png|webp)$/i.test(photo.src.split("?")[0]));

export const allPhotos: Photo[] = [
  ...selectedPhotos,
  ...seriesHighlights,
  ...(dsc04741 && !seriesHighlights.some((photo) => photo.src === dsc04741.src) ? [dsc04741] : []),
];

export const portfolioVideos = [
  ...Object.entries(videoFiles).filter(([path]) => !/C0180\.MP4$/i.test(path)),
  ...Object.entries(browserReadyVideos),
]
  .sort(([a], [b]) => a.localeCompare(b, "pt-BR", { numeric: true }))
  .map(([path, src]) => ({ src, title: titleFromFilename(path.split("/").pop() ?? "Vídeo") }));
