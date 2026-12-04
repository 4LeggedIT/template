/**
 * SHARED PATTERN: do not edit in a site repo.
 * Source: github.com/4LeggedIT/internal-tools
 *   4leggedit-websites/templates-sources/lib/use-is-framed.ts
 * Change it there, then sync it to every site.
 */
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

const getSnapshot = () => {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
};

/**
 * True when the page is running inside an iframe (for example the on-page application modal).
 * The server snapshot is false, so prerender and hydration match; the client value applies after.
 */
export function useIsFramed(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}
