/**
 * Files a site-visit request can carry (plans, photos). They are kept in a
 * private Vercel Blob store, under their lead's folder; the lead keeps the
 * list. Shared by the form, the upload route and the server.
 */
export const MAX_FILES = 10;
export const MAX_FILE_BYTES = 25 * 1024 * 1024;

const TYPES: Record<string, string> = {
  pdf: "application/pdf",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  heic: "image/heic",
  heif: "image/heif",
};
export const FILE_TYPES = [...new Set(Object.values(TYPES))];
/** For the file picker's `accept`. */
export const FILE_ACCEPT = Object.keys(TYPES).map((ext) => `.${ext}`).join(",");

/** The type from the name's ending (browsers leave HEIC's empty); null when not one we take. */
export const fileType = (name: string) => TYPES[name.split(".").pop()?.toLowerCase() ?? ""] ?? null;

/** Where a lead's files are kept. */
export const leadFolder = (id: string) => `leads/${id}/`;

export type LeadFile = { path: string; name: string; size: number };

/** The list the form sends, keeping only entries that lie in this lead's folder. */
export function parseFiles(input: unknown, leadId: string): LeadFile[] {
  if (!Array.isArray(input)) return [];
  return input.slice(0, MAX_FILES).flatMap((f: Partial<LeadFile> | null) => {
    const { path, name, size } = f ?? {};
    if (typeof path !== "string" || typeof name !== "string" || typeof size !== "number") return [];
    if (!path.startsWith(leadFolder(leadId)) || path.includes("..")) return [];
    return [{ path, name: name.slice(0, 200), size }];
  });
}
