import "server-only";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, get, put } from "@vercel/blob";

const root = path.join(process.cwd(), ".data", "files");
function onVercel() {
  if (process.env.BLOB_READ_WRITE_TOKEN) return true;
  if (process.env.VERCEL) throw new Error("BLOB_READ_WRITE_TOKEN is missing. In Vercel: Storage > Create > Blob, choose Private, then connect it to this project.");
  return false;
}
export async function saveFile(key: string, body: Buffer, type: string) {
  if (onVercel()) return void (await put(key, body, { access: "private", contentType: type, addRandomSuffix: false }));
  await mkdir(path.dirname(path.join(root, key)), { recursive: true });
  await writeFile(path.join(root, key), body);
}
export async function openFile(key: string): Promise<ReadableStream | Uint8Array | null> {
  if (onVercel()) return (await get(key, { access: "private" }))?.stream ?? null;
  return readFile(path.join(root, key)).then((b) => new Uint8Array(b), () => null);
}
export async function removeFile(key: string) {
  if (onVercel()) return void (await del(key));
  await unlink(path.join(root, key)).catch(() => {});
}
/** Trusts the bytes, not the name the browser sent. */
export function sniff(b: Buffer): "image/jpeg" | "image/png" | "image/webp" | "application/pdf" | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP") return "image/webp";
  if (b.subarray(0, 5).toString("latin1") === "%PDF-") return "application/pdf";
  return null;
}
