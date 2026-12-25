"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { subscribeToTheme } from "@/lib/theme";
import type { CodeScene } from "./codeScene";

interface FlightSceneProps {
  /** lets the typing test drive the rocket; without it the pointer steers */
  onSceneChange?: (scene: CodeScene | null) => void;
}

const prefersReducedMotion = (): boolean => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function FlightScene({ onSceneChange }: FlightSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<CodeScene | null>(null);
  const isVisibleRef = useRef(false);
  const isPausedRef = useRef(false);
  const [isReady, setIsReady] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let isCancelled = false;
    const cleanups: (() => void)[] = [];

    const start = async () => {
      const { createCodeScene } = await import("./codeScene");
      if (isCancelled) return;
      const scene = createCodeScene(canvas, Boolean(onSceneChange));
      sceneRef.current = scene;
      onSceneChange?.(scene);
      isPausedRef.current = prefersReducedMotion();
      setIsPaused(isPausedRef.current);
      setIsReady(true);

      const update = () => scene.setRunning(isVisibleRef.current && !isPausedRef.current && !document.hidden);
      const visibility = new IntersectionObserver(([entry]) => {
        isVisibleRef.current = entry.isIntersecting;
        update();
      });
      const size = new ResizeObserver(scene.resize);
      const steer = (event: PointerEvent) =>
        scene.steer((event.clientX / window.innerWidth) * 2 - 1, (event.clientY / window.innerHeight) * 2 - 1);
      visibility.observe(canvas);
      size.observe(canvas);
      document.addEventListener("visibilitychange", update);
      if (!onSceneChange) window.addEventListener("pointermove", steer, { passive: true });
      cleanups.push(
        subscribeToTheme(scene.refreshColors),
        () => visibility.disconnect(),
        () => size.disconnect(),
        () => document.removeEventListener("visibilitychange", update),
        () => window.removeEventListener("pointermove", steer),
        scene.dispose
      );
    };

    start().catch(() => {
      // Without WebGL the page keeps its plain background, and everything else still works.
    });
    return () => {
      isCancelled = true;
      cleanups.forEach((cleanup) => cleanup());
      sceneRef.current = null;
      onSceneChange?.(null);
    };
  }, [onSceneChange]);

  const togglePause = () => {
    isPausedRef.current = !isPausedRef.current;
    setIsPaused(isPausedRef.current);
    sceneRef.current?.setRunning(isVisibleRef.current && !isPausedRef.current);
  };

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        data-ready={isReady}
        className={`absolute inset-0 size-full transition-opacity duration-300 ${isReady ? "opacity-100" : "opacity-0"}`}
      />
      {isReady && (
        <button
          type="button"
          onClick={togglePause}
          aria-label={isPaused ? "Play animation" : "Pause animation"}
          className="icon-button absolute bottom-4 right-4 z-20 border border-control bg-editor"
        >
          <Icon name={isPaused ? "play" : "pause"} />
        </button>
      )}
    </>
  );
}
