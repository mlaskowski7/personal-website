const OPEN_EVENT = "palette:open";

export const openPalette = (): void => {
  window.dispatchEvent(new Event(OPEN_EVENT));
};

export const onPaletteOpen = (listener: () => void): (() => void) => {
  window.addEventListener(OPEN_EVENT, listener);
  return () => window.removeEventListener(OPEN_EVENT, listener);
};
