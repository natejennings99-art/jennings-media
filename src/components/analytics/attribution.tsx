"use client";

import { useEffect, useState } from "react";
import { ATTRIBUTION_KEYS, ATTRIBUTION_STORAGE_KEY, attrField, firstTouch, type Attribution } from "@/lib/leads/attribution";

/**
 * First touch of this visit: UTM tags, the outside site that sent them and the page they
 * landed on. Kept in sessionStorage (this tab, this visit; no cookie) so it survives moving
 * from the landing page to the page with the form.
 */
export function readFirstTouch(): Attribution {
  if (typeof window === "undefined") return {};
  try {
    const saved = window.sessionStorage.getItem(ATTRIBUTION_STORAGE_KEY);
    if (saved) return JSON.parse(saved) as Attribution;
    const fresh = firstTouch(window.location, document.referrer);
    window.sessionStorage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(fresh));
    return fresh;
  } catch {
    // Storage blocked (private mode): still report what this page knows.
    return firstTouch(window.location, document.referrer);
  }
}

/** Mounted once in the root layout so the landing page is recorded even if the form is three pages later. */
export function AttributionCapture() {
  useEffect(() => {
    readFirstTouch();
  }, []);
  return null;
}

/** Hidden inputs every lead form carries. Empty on the server render; filled in the browser. */
export function AttributionFields() {
  const [a, setA] = useState<Attribution>({});
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sessionStorage only exists in the browser
    setA(readFirstTouch());
  }, []);
  return (
    <>
      {ATTRIBUTION_KEYS.map((k) => (
        <input key={k} type="hidden" name={attrField(k)} value={a[k] ?? ""} readOnly />
      ))}
    </>
  );
}
