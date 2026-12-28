// Uso: npm run fotos
//       npm run fotos -- --nome=moda-azul
//
// Processa fotos e GIFs nas subpastas de novas-fotos/, e vídeos na pasta
// VIDEOS. Os arquivos originais processados ficam em processadas/.

import { copyFile, readdir, mkdir, rename, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const MAX_SIDE = 2200; // maior lado da imagem, em pixels
const QUALITY = 82;    // qualidade do webp (0-100)

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const inputDir = path.join(root, "novas-fotos");
const doneDir = path.join(inputDir, "processadas");
const outDir = path.join(root, "src", "photos");
const videoOutDir = path.join(root, "src", "videos");
const IMAGE = /\.(jpe?g|png|webp|avif|tiff?)$/i;
const GIF = /\.gif$/i;
const VIDEO = /\.(mp4|webm|mov|m4v)$/i;

const nameArg = process.argv.find((a) => a.startsWith("--nome="));
const fixedName = nameArg ? slugify(nameArg.slice(7)) : "";

function slugify(text) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// IMG_1234, DSC_0042, PXL_2024..., "foto 3" etc. viram "foto"
const GENERIC = /^(img|dsc|dscf|dscn|pxl|mvimg|image|photo|foto|screenshot|whatsapp|cam)?[-_\d]*$/;

function niceName(file) {
  if (fixedName) return fixedName;
  const slug = slugify(path.parse(file).name);
  return !slug || GENERIC.test(slug) ? "foto" : slug;
}

async function nextNumber(directory) {
  await mkdir(directory, { recursive: true });
  const nums = (await readdir(directory))
    .map((f) => /^(\d+)/.exec(f)?.[1])
    .filter(Boolean)
    .map(Number);
  return nums.length ? Math.max(...nums) + 1 : 1;
}

async function findMedia(directory = inputDir, relativeDir = "") {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const relative = path.join(relativeDir, entry.name);
    if (entry.isDirectory()) {
      if (!relativeDir && entry.name.toLowerCase() === "processadas") continue;
      files.push(...await findMedia(path.join(directory, entry.name), relative));
    } else if (IMAGE.test(entry.name) || GIF.test(entry.name) || VIDEO.test(entry.name)) {
      files.push({ from: path.join(directory, entry.name), relative });
    }
  }

  return files;
}

function mediaName(file, relative) {
  if (fixedName) return fixedName;
  const project = path.dirname(relative);
  const prefix = project === "." ? "" : `${slugify(path.basename(project))}-`;
  return `${prefix}${niceName(file)}`;
}

async function archiveOriginal(from, relative) {
  const destination = path.join(doneDir, relative);
  await mkdir(path.dirname(destination), { recursive: true });
  await rename(from, destination);
}

await mkdir(inputDir, { recursive: true });
await mkdir(outDir, { recursive: true });
await mkdir(videoOutDir, { recursive: true });
const files = (await findMedia()).sort((a, b) =>
  a.relative.localeCompare(b.relative, "pt-BR", { numeric: true })
);

if (files.length === 0) {
  console.log("Nenhuma foto, GIF ou vídeo novo encontrado em novas-fotos/.");
  process.exit(0);
}

let photoNumber = await nextNumber(outDir);
let videoNumber = await nextNumber(videoOutDir);
let ok = 0;

for (const { from, relative } of files) {
  const file = path.basename(relative);
  const extension = path.extname(file).toLowerCase();
  const name = mediaName(file, relative);

  try {
    let to;
    let outName;

    if (IMAGE.test(file)) {
      outName = `${String(photoNumber).padStart(2, "0")}-${name}.webp`;
      to = path.join(outDir, outName);
      await sharp(from)
        .rotate()
        .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: "inside", withoutEnlargement: true })
        .webp({ quality: QUALITY })
        .toFile(to);
      photoNumber++;
    } else if (GIF.test(file)) {
      outName = `${String(photoNumber).padStart(2, "0")}-${name}.gif`;
      to = path.join(outDir, outName);
      await copyFile(from, to);
      photoNumber++;
    } else {
      outName = `${String(videoNumber).padStart(2, "0")}-${name}${extension}`;
      to = path.join(videoOutDir, outName);
      await copyFile(from, to);
      videoNumber++;
    }

    await archiveOriginal(from, relative);
    const kb = Math.round((await stat(to)).size / 1024);
    console.log(`✔ ${relative}  →  ${outName}  (${kb} KB)`);
    ok++;
  } catch (err) {
    console.error(`✖ ${relative}: não consegui processar (${err.message})`);
  }
}

console.log(`\n${ok} arquivo(s) de mídia adicionado(s).`);
