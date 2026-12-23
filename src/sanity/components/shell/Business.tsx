"use client";

import { EditIcon } from "@sanity/icons/Edit";
import { useEditState, useWorkspace } from "sanity";
import { BUSINESS } from "../../navigation";
import { useNav } from "./useNav";

type Contact = { name?: string; photo?: { asset?: { _ref?: string } } };

/** The customer this admin belongs to: their name and photo as being edited, and the way to the business details. */
export function Business() {
  const { title, projectId, dataset } = useWorkspace();
  const { isAt, linkTo } = useNav();
  // The form ignores an address it is already on, even from another tab: then go to the name inside the details
  const target = isAt(BUSINESS) ? { ...BUSINESS, field: `${BUSINESS.field}.name` } : BUSINESS;
  const { draft, published } = useEditState(BUSINESS.document!, BUSINESS.document!);
  const contact = (draft ?? published)?.contact as Contact | undefined;
  const name = contact?.name?.trim() || title;
  // "image-<id>-<width>x<height>-<format>", the asset's own id
  const file = contact?.photo?.asset?._ref?.match(/^image-(.+)-(\w+)$/);

  return (
    <a className="admin-business" title={`${name}: ${BUSINESS.title.toLowerCase()}`} aria-label={`${name}: edit ${BUSINESS.title.toLowerCase()}`} {...linkTo(target)}>
      {file ? (
        // eslint-disable-next-line @next/next/no-img-element -- also runs outside Next.js, in the standalone Studio
        <img className="admin-photo" alt="" src={`https://cdn.sanity.io/images/${projectId}/${dataset}/${file[1]}.${file[2]}?w=96&h=96&fit=crop`} />
      ) : (
        <span className="admin-photo" aria-hidden="true">
          {name.split(/\s+/).slice(0, 2).map((word) => word[0]).join("").toUpperCase()}
        </span>
      )}
      <span className="admin-label">{name}</span>
      <EditIcon />
    </a>
  );
}
