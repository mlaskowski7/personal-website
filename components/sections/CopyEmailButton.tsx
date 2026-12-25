"use client";

import { useEffect, useState } from "react";
import { emailAddress } from "@/lib/constants";

type CopyState = "idle" | "copied" | "failed";

const LABELS: Record<CopyState, string> = {
  idle: "Copy email address",
  copied: "Email address copied",
  failed: "Select the address to copy it",
};

const RESET_DELAY_MS = 2500;

export function CopyEmailButton() {
  const [state, setState] = useState<CopyState>("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), RESET_DELAY_MS);
    return () => clearTimeout(timer);
  }, [state]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(emailAddress);
      setState("copied");
    } catch {
      setState("failed");
    }
  };

  return (
    <button type="button" onClick={() => void copy()} className="button bg-on-ball text-ball hover:bg-[black]">
      <span aria-live="polite">{LABELS[state]}</span>
    </button>
  );
}
