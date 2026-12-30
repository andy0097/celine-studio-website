import { del, get, list } from "@vercel/blob";
import { leadFolder } from "./files";

/** The private Blob store holding leads' files. Server only. */
// Passed on every call: left to itself the library prefers Vercel's OIDC sign-in,
// which the store's connection doesn't allow in every environment (not on a developer's machine).
export const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();
export const blobConfigured = Boolean(blobToken);
const token = blobToken;

export async function countLeadFiles(id: string) {
  return (await list({ prefix: leadFolder(id), token })).blobs.length;
}

/** Deletes everything a lead uploaded, sent or not. */
export async function deleteLeadFiles(id: string) {
  if (!blobConfigured) return;
  const { blobs } = await list({ prefix: leadFolder(id), token });
  if (blobs.length) await del(blobs.map((b) => b.url), { token });
}

export const readLeadFile = (path: string) => get(path, { access: "private", token });
