import { createDataAttribute, stegaClean } from "next-sanity";
import { adminUrl, dataset, projectId } from "../env";

/**
 * Click-to-edit for what is not text. In the live preview every text already
 * carries an invisible marker that opens its field; this gives images and
 * whole sections theirs: an `edit` value the components put on the element
 * as `data-sanity`. It works because query results keep the documents' own
 * field names and carry `_id` + `_type` (see queries.ts).
 */

type Doc = { id: string; type: string };
type Obj = Record<string, unknown>;

/** Values the code compares or links with: they must not carry a text marker. */
const PLAIN = new Set(["_id", "_type", "_key", "slug", "slugs", "category", "number", "background", "style", "page", "imageSide", "anchor", "updated", "schemaMarkup", "email", "phone"]);

const isPhoto = (o: Obj) => "src" in o && "sketch" in o;
const isSection = (o: Obj) => "visible" in o && "background" in o;

function attribute(doc: Doc, path: string) {
  return createDataAttribute({ baseUrl: adminUrl, projectId, dataset, ...doc, path }).toString();
}

function visit(value: unknown, doc: Doc | null, path: string): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => {
      const key = item && typeof item === "object" ? (item as Obj)._key : undefined;
      return visit(item, doc, typeof key === "string" ? `${path}[_key=="${stegaClean(key)}"]` : path);
    });
  }
  if (!value || typeof value !== "object") return value;
  const obj = value as Obj;

  // A document: fields inside it are its own
  const inside = typeof obj._id === "string" && typeof obj._type === "string";
  const from = inside ? { id: stegaClean(obj._id as string).replace(/^drafts\./, ""), type: stegaClean(obj._type as string) } : doc;
  const base = inside ? "" : path;

  const result: Obj = {};
  for (const [key, child] of Object.entries(obj)) {
    result[key] = PLAIN.has(key) ? stegaClean(child) : visit(child, from, base ? `${base}.${key}` : key);
  }
  if (from && base && (isPhoto(obj) || isSection(obj))) result.edit = attribute(from, base);
  return result;
}

/** The query result with an `edit` value on every image and section. Preview only. */
export function withEditTargets<T>(data: T): T {
  return visit(data, null, "") as T;
}
