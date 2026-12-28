const files = import.meta.glob<string>(
  "./videos/*.{mp4,webm,mov,m4v,MP4,WEBM,MOV,M4V}",
  { eager: true, query: "?url", import: "default" }
);

function titleFromFilename(path: string) {
  const file = path.split("/").pop() ?? "Vídeo";
  const title = file
    .replace(/\.[^.]+$/, "")
    .replace(/^[\d\s._-]+/, "")
    .replace(/[-_]+/g, " ")
    .trim();
  return title ? title.charAt(0).toUpperCase() + title.slice(1) : "Vídeo";
}

export const videos = Object.entries(files)
  .sort(([a], [b]) => a.localeCompare(b, "pt-BR", { numeric: true }))
  .map(([path, src]) => ({ src, title: titleFromFilename(path) }));
