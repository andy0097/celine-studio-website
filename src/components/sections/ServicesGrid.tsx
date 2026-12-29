import SketchImage, { type SketchImageData } from "@/components/elements/SketchImage";

type Service = { title: string; text: string | null };
/** Decorative photos by their position in the three-column grid. */
type CellPhotos = Record<number, SketchImageData>;

/**
 * Column rules and padding: a dashed rule left of every cell but the first
 * in its row. `sm` and `lg` are the cell's positions in the two- and
 * three-column grids (they differ when a photo is left out on tablets).
 */
function cellClass(sm: number, lg: number) {
  const smClass = sm % 2 === 0 ? "sm:border-l-0 sm:pl-0 sm:pr-space-xl" : "sm:border-l sm:px-space-xl";
  const lgFirst = lg % 3 === 0;
  const lgLast = lg % 3 === 2;
  const lgClass = `${lgFirst ? "lg:border-l-0 lg:pl-0" : "lg:border-l lg:pl-space-xl"} ${lgLast ? "lg:pr-0" : "lg:pr-space-xl"}`;
  return `${smClass} ${lgClass}`;
}

/** The services in order, with a null for every photo cell. */
function toCells(items: Service[], photos: CellPhotos) {
  const cells: (Service | null)[] = [];
  for (const item of items) {
    while (cells.length in photos) cells.push(null);
    cells.push(item);
  }
  return cells;
}

/**
 * The six stages, 3 × 2 (2 × 3 on tablets, stacked on phones), between
 * dashed dividers — the top one at 50%, the rest at 20% — with dashed
 * column rules. `photos` fills the cells at those positions of the
 * three-column grid, edge to edge between the rules; tablets keep an even
 * number of cells so the last row stays full, and phones show only the list.
 */
export default function ServicesGrid({
  items,
  photos = {},
  single = false,
}: {
  items: Service[];
  photos?: CellPhotos;
  /** One stage under the other at every width, for a narrow column. */
  single?: boolean;
}) {
  const cells = toCells(items, photos);
  const photoCells = cells.flatMap((c, i) => (c ? [] : [i]));
  // With an odd cell count, tablets skip one photo (the middle one)
  const lgOnly = photoCells.length > 0 && cells.length % 2 === 1 ? photoCells[Math.floor(photoCells.length / 2)] : -1;
  const withPhotos = photoCells.length > 0;
  return (
    <ol data-stagger className={`grid grid-cols-1 border-t border-dashed border-ink/50 ${single ? "" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
      {cells.map((s, i) => {
        const rules = single ? "" : cellClass(lgOnly >= 0 && i > lgOnly ? i - 1 : i, i);
        if (!s) {
          return (
            <li key={`photo-${i}`} aria-hidden className={`group relative hidden border-b border-dashed border-ink/20 ${i === lgOnly ? "" : "sm:block"} lg:block ${rules}`}>
              <div data-wipe className="absolute inset-0 overflow-clip bg-surface-alt">
                <SketchImage image={photos[i]} sizes="(min-width: 1024px) 33vw, 50vw" />
              </div>
            </li>
          );
        }
        const number = cells.slice(0, i + 1).filter(Boolean).length;
        return (
          <li
            key={s.title}
            className={`flex flex-col gap-space-md border-b border-dashed border-ink/20 pt-space-xl pb-[40px] ${withPhotos ? "sm:min-h-[calc(var(--spacing-space-5xl)*2)] sm:justify-between" : ""} ${rules}`}
          >
            <span className="type-label text-ink-muted">{String(number).padStart(2, "0")}</span>
            <h3 className="type-lead">{s.title}</h3>
            {s.text && <p className="type-link-list text-ink-muted">{s.text}</p>}
          </li>
        );
      })}
    </ol>
  );
}
