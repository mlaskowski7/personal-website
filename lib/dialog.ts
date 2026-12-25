import type { MouseEvent } from "react";

export const closeOnBackdropClick = (event: MouseEvent<HTMLDialogElement>): void => {
  if (event.target === event.currentTarget) event.currentTarget.close();
};
