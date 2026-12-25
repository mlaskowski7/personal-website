"use client";

import { useParams } from "next/navigation";
import { useEffect } from "react";

const MARK = "data-linked";

const markEntry = () => {
  document.querySelectorAll(`[${MARK}]`).forEach((entry) => entry.removeAttribute(MARK));
  const entry = document.getElementById(window.location.hash.slice(1));
  entry?.setAttribute(MARK, "");
  entry?.scrollIntoView();
};

/** Client navigation does not update the CSS :target, so the linked entry gets an attribute instead. */
export function MarkLinkedEntry() {
  // Next.js returns a new params object on every navigation, including one that only changes the hash.
  const navigation = useParams();
  useEffect(() => {
    markEntry();
    window.addEventListener("hashchange", markEntry);
    return () => window.removeEventListener("hashchange", markEntry);
  }, [navigation]);
  return null;
}
