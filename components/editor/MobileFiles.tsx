"use client";

import { useRef } from "react";
import { Icon } from "@/components/Icon";
import { closeOnBackdropClick } from "@/lib/dialog";
import { Explorer } from "./Explorer";

export function MobileFiles() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const close = () => dialogRef.current?.close();
  return (
    <>
      <button type="button" aria-label="All files" onClick={() => dialogRef.current?.showModal()} className="icon-button lg:hidden">
        <Icon name="menu" />
      </button>
      <dialog
        ref={dialogRef}
        aria-label="All files"
        className="drawer lg:hidden"
        onClick={(event) => {
          closeOnBackdropClick(event);
          if (event.target instanceof Element && event.target.closest("a")) close();
        }}
      >
        <button type="button" aria-label="Close files" onClick={close} className="icon-button absolute right-1 top-0">
          <Icon name="close" />
        </button>
        <Explorer />
      </dialog>
    </>
  );
}
