"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { findProject } from "@/lib/constants";

export function OpenLinkedLane() {
  const router = useRouter();
  useEffect(() => {
    const followHash = () => {
      const id = window.location.hash.slice(1);
      if (findProject(id)) {
        router.replace(`/projects/${id}`);
        return;
      }
      const target = document.getElementById(id);
      if (target instanceof HTMLDetailsElement) {
        target.open = true;
        target.scrollIntoView();
      }
    };
    followHash();
    window.addEventListener("hashchange", followHash);
    return () => window.removeEventListener("hashchange", followHash);
  }, [router]);
  return null;
}
