import { notFound } from "next/navigation";

/** Any address no page answers to: shows the site's own 404, in the address's language. */
export default function UnknownPage() {
  notFound();
}
