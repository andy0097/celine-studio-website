type Service = { title: string; text: string | null };

/**
 * Column rules and padding: a dashed rule left of every cell but the first
 * in its row. `sm` and `lg` are the cell's positions in the two- and
 * three-column grids (they differ when empty cells are left out on tablets).
 */
function cellClass(sm: number, lg: number) {
  const smClass = sm % 2 === 0 ? "sm:border-l-0 sm:pl-0 sm:pr-space-xl" : "sm:border-l sm:px-space-xl";
  const lgFirst = lg % 3 === 0;
  const lgLast = lg % 3 === 2;
  const lgClass = `${lgFirst ? "lg:border-l-0 lg:pl-0" : "lg:border-l lg:pl-space-xl"} ${lgLast ? "lg:pr-0" : "lg:pr-space-xl"}`;
  return `${smClass} ${lgClass}`;
}

/** The services in order, with a null for every empty cell. */
function toCells(items: Service[], emptyCells: number[]) {
  const cells: (Service | null)[] = [];
  for (const item of items) {
    while (emptyCells.includes(cells.length)) cells.push(null);
    cells.push(item);
  }
  return cells;
}

/**
 * The six stages, 3 × 2 (2 × 3 on tablets, stacked on phones), between
 * dashed dividers — the top one at 50%, the rest at 20% — with dashed
 * column rules. `emptyCells` leaves gaps at those positions of the
 * three-column grid; tablets keep an even number of them so the last row
 * stays full, and phones have none.
 */
export default function ServicesGrid({ items, emptyCells = [] }: { items: Service[]; emptyCells?: number[] }) {
  const cells = toCells(items, emptyCells);
  const empties = cells.flatMap((c, i) => (c ? [] : [i]));
  // With an odd cell count, tablets skip one empty cell (the middle one)
  const lgOnly = empties.length > 0 && cells.length % 2 === 1 ? empties[Math.floor(empties.length / 2)] : -1;
  const sparse = empties.length > 0;
  return (
    <ol data-stagger className="grid grid-cols-1 border-t border-dashed border-ink/50 sm:grid-cols-2 lg:grid-cols-3">
      {cells.map((s, i) => {
        const rules = cellClass(lgOnly >= 0 && i > lgOnly ? i - 1 : i, i);
        if (!s) {
          return <li key={`empty-${i}`} aria-hidden className={`hidden border-b border-dashed border-ink/20 ${i === lgOnly ? "" : "sm:block"} lg:block ${rules}`} />;
        }
        const number = cells.slice(0, i + 1).filter(Boolean).length;
        return (
          <li
            key={s.title}
            className={`flex flex-col gap-space-md border-b border-dashed border-ink/20 pt-space-xl pb-[40px] ${sparse ? "sm:min-h-[calc(var(--spacing-space-5xl)*2)] sm:justify-between" : ""} ${rules}`}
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
