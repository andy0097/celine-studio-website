"use client";

import { useSyncExternalStore } from "react";
import type { SchemaLocale } from "./schemaTypes/localized";

/**
 * The language the admin is showing: one switch (on each form) for every field in
 * every form and for the page in the live preview. Romanian is the main
 * language, so it is the one to start in. Remembered per browser.
 */
const KEY = "celine-edit-language";
const listeners = new Set<() => void>();
let current: SchemaLocale | null = null;

function read(): SchemaLocale {
  if (current) return current;
  try {
    current = localStorage.getItem(KEY) === "en" ? "en" : "ro";
  } catch {
    current = "ro";
  }
  return current;
}

export function setEditLanguage(next: SchemaLocale) {
  if (next === read()) return;
  current = next;
  try {
    localStorage.setItem(KEY, next);
  } catch {
    // Private window: the choice lasts until the page is closed
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useEditLanguage(): SchemaLocale {
  return useSyncExternalStore(subscribe, read, () => "ro");
}

/* ---------- What still needs translating ---------- */

export type MissingTranslation = { path: (string | { _key: string })[]; romanian: string };

function text(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (Array.isArray(value)) return value.map((b) => ((b as { children?: { text?: string }[] })?.children ?? []).map((c) => c.text ?? "").join("")).join(" ").trim();
  if (value && typeof value === "object" && "current" in value) return String((value as { current?: string }).current ?? "").trim();
  return "";
}

/** Every text inside `value` that is written in Romanian but not in English yet. */
export function missingTranslations(value: unknown, path: MissingTranslation["path"] = []): MissingTranslation[] {
  if (Array.isArray(value)) {
    return value.flatMap((item) =>
      item && typeof item === "object" && "_key" in item ? missingTranslations(item, [...path, { _key: String(item._key) }]) : [],
    );
  }
  if (!value || typeof value !== "object") return [];
  const obj = value as Record<string, unknown>;
  if ("ro" in obj || "en" in obj) {
    const romanian = text(obj.ro);
    return romanian && !text(obj.en) ? [{ path, romanian }] : [];
  }
  return Object.entries(obj).flatMap(([key, child]) => (key.startsWith("_") ? [] : missingTranslations(child, [...path, key])));
}

/** How many texts inside `value` are written in Romanian, translated or not. */
export function countTexts(value: unknown): number {
  if (Array.isArray(value)) return value.reduce<number>((sum, item) => sum + countTexts(item), 0);
  if (!value || typeof value !== "object") return 0;
  if ("ro" in value || "en" in value) return text((value as Record<string, unknown>).ro) ? 1 : 0;
  return Object.values(value).reduce<number>((sum, child) => sum + countTexts(child), 0);
}
