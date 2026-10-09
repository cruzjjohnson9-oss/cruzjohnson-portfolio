import "server-only";

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Slot } from "../types";

// Reads Cruz's words from content/ at build time. A `## ` heading is a
// slot key, exactly as written. A slot's value is the text under its
// heading, outside HTML comments. Comments are notes for Cruz: they never
// render, and their text never goes into a marker. The `# ` title line and
// comment-only lines between sections are not slots.

export interface ParsedFile {
  /** Short name used in markers: "labels", "home", "about", or a node slug. */
  short: string;
  slots: Map<string, string | null>;
}

function parse(short: string, raw: string): ParsedFile {
  const withoutComments = raw.replace(/<!--[\s\S]*?-->/g, "");
  const slots = new Map<string, string | null>();
  const sections = withoutComments.split(/^## +/m).slice(1);
  for (const section of sections) {
    const newline = section.indexOf("\n");
    const key = (newline === -1 ? section : section.slice(0, newline)).trim();
    const body = (newline === -1 ? "" : section.slice(newline + 1)).trim();
    slots.set(key, body === "" ? null : body);
  }
  return { short, slots };
}

const cache = new Map<string, ParsedFile>();

function load(relPath: string, short: string): ParsedFile {
  const hit = cache.get(relPath);
  if (hit) return hit;
  const path = join(process.cwd(), "content", relPath);
  const parsed = existsSync(path)
    ? parse(short, readFileSync(path, "utf8"))
    : { short, slots: new Map<string, string | null>() };
  cache.set(relPath, parsed);
  return parsed;
}

function slotFrom(file: ParsedFile, key: string): Slot {
  return { file: file.short, key, text: file.slots.get(key) ?? null };
}

/** A short label from content/labels.md, by dotted key. */
export function label(key: string): Slot {
  return slotFrom(load("labels.md", "labels"), key);
}

/** A slot from content/home.md, by heading. */
export function homeSlot(key: string): Slot {
  return slotFrom(load("home.md", "home"), key);
}

/** A slot from content/about.md, by heading. */
export function aboutSlot(key: string): Slot {
  return slotFrom(load("about.md", "about"), key);
}

/** A slot from content/nodes/<slug>.md, by heading. */
export function nodeSlot(slug: string, key: string): Slot {
  return slotFrom(load(`nodes/${slug}.md`, slug), key);
}

export const ABOUT_PART_KEYS = [
  "Who I am",
  "How I build",
  "Before the first client",
  "Why coaches",
  "Who helped",
  "Jobs alongside school",
  "Tools I built for my own business",
] as const;

/**
 * The tag words are Cruz's; they fall back to the data value (VERIFIED,
 * CLAIMED, INFERRED), since CLAUDE.md lists tags among the data that may
 * render.
 */
export function tagWord(t: "VERIFIED" | "CLAIMED" | "INFERRED"): string {
  const slot = label(`tag.${t.toLowerCase()}`);
  return slot.text ?? t;
}
