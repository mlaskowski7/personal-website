"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { findProject } from "@/lib/constants";

export function OpenOldLinks() {
  const router = useRouter();
  useEffect(() => {
    const slug = window.location.hash.slice(1);
    if (findProject(slug)) router.replace(`/projects/${slug}`);
  }, [router]);
  return null;
}
