import { HomeIcon } from "@sanity/icons/Home";
import type { Tool } from "sanity";
import { HomeTool } from "./HomeTool";

/** The first screen of the admin. */
export function homeTool(): Tool {
  return { name: "home", title: "Home", icon: HomeIcon, component: HomeTool };
}
