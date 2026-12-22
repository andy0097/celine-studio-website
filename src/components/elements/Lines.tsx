import { Fragment } from "react";

/** Text whose line breaks are kept as `<br>` (the line-by-line reveal only respects those, not `white-space`). */
export default function Lines({ text }: { text: string }) {
  return text.split("\n").map((line, i) => (
    <Fragment key={i}>
      {i > 0 && <br />}
      {line}
    </Fragment>
  ));
}
