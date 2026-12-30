import { del, get, list } from "@vercel/blob";
import { leadFolder } from "./files";

/** The private Blob store holding leads' files. Server only. */
export const blobConfigured = Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());

export async function countLeadFiles(id: string) {
  return (await list({ prefix: leadFolder(id) })).blobs.length;
}

/** Deletes everything a lead uploaded, sent or not. */
export async function deleteLeadFiles(id: string) {
  if (!blobConfigured) return;
  const { blobs } = await list({ prefix: leadFolder(id) });
  if (blobs.length) await del(blobs.map((b) => b.url));
}

export const readLeadFile = (path: string) => get(path, { access: "private" });
