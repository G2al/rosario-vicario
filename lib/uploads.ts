import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

// Le foto caricate dal pannello finiscono in UPLOAD_DIR (fuori da Git) e sono servite
// da app/uploads/[...path]/route.ts sotto l'indirizzo /uploads/...

export const uploadDir = () =>
  path.resolve(process.env.UPLOAD_DIR || path.join(/* turbopackIgnore: true */ process.cwd(), "uploads"));

const MAX_BYTES = 20 * 1024 * 1024;

export function hasFile(value: FormDataEntryValue | null): value is File {
  return value instanceof File && value.size > 0;
}

/** Ridimensiona (lato lungo max 1600px), raddrizza secondo l'EXIF e salva in JPEG. */
export async function saveImage(file: File, folder: "risultati" | "recensioni" | "attestati") {
  if (!file.type.startsWith("image/")) throw new Error(`"${file.name}" non è un'immagine`);
  if (file.size > MAX_BYTES) throw new Error(`"${file.name}" supera i 20 MB`);

  const buffer = await sharp(Buffer.from(await file.arrayBuffer()))
    .rotate()
    .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 85, mozjpeg: true })
    .toBuffer();

  const dir = path.join(uploadDir(), folder);
  await mkdir(dir, { recursive: true });
  const name = `${randomUUID()}.jpg`;
  await writeFile(path.join(dir, name), buffer);
  return `/uploads/${folder}/${name}`;
}

/** Elimina un file caricato dal pannello. Le immagini originali in /public non vengono mai toccate. */
export async function deleteImage(url: string | null | undefined) {
  if (!url?.startsWith("/uploads/")) return;
  const file = path.join(uploadDir(), url.slice("/uploads/".length));
  if (!file.startsWith(uploadDir())) return;
  await unlink(file).catch(() => {});
}
