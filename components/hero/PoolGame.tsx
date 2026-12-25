"use client";

import { useEffect, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { readTheme, subscribeToTheme } from "@/lib/theme";
import { Icon } from "../Icon";
import type { PoolScene, ShotResult } from "./poolScene";

interface Score {
  goals: number;
  shots: number;
  lastResult?: ShotResult;
}

const describeScore = ({ goals, shots, lastResult }: Score): string => {
  if (!lastResult) return "Click or tap the goal to shoot";
  const outcome = lastResult === "goal" ? "Goal!" : "Saved.";
  return `${outcome} ${goals} of ${shots} scored`;
};

export function PoolGame({ children }: { children: ReactNode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<PoolScene | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [score, setScore] = useState<Score>({ goals: 0, shots: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let isCancelled = false;
    const cleanups: Array<() => void> = [];

    const start = async () => {
      const { createPoolScene } = await import("./poolScene");
      if (isCancelled) return;
      const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const scene = createPoolScene({
        canvas,
        theme: readTheme(),
        prefersReducedMotion,
        onShotEnd: (result) =>
          setScore(({ goals, shots }) => ({
            goals: goals + (result === "goal" ? 1 : 0),
            shots: shots + 1,
            lastResult: result,
          })),
      });
      sceneRef.current = scene;
      const resizeObserver = new ResizeObserver(scene.resize);
      resizeObserver.observe(canvas);
      const visibilityObserver = new IntersectionObserver(([entry]) => setIsVisible(entry.isIntersecting));
      visibilityObserver.observe(canvas);
      cleanups.push(
        () => resizeObserver.disconnect(),
        () => visibilityObserver.disconnect(),
        subscribeToTheme(() => scene.setTheme(readTheme())),
        scene.dispose
      );
      setIsPaused(prefersReducedMotion);
      setIsReady(true);
    };

    start().catch((error: unknown) => {
      console.warn("The 3D pool could not start, so the hero stays static.", error);
    });
    return () => {
      isCancelled = true;
      sceneRef.current = null;
      for (const cleanup of cleanups) cleanup();
    };
  }, []);

  useEffect(() => {
    if (isReady) sceneRef.current?.setRunning(isVisible && !isPaused);
  }, [isReady, isVisible, isPaused]);

  const aim = (event: PointerEvent | MouseEvent) =>
    sceneRef.current?.aimAt(event.clientX, event.clientY);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="hero-canvas"
        data-ready={isReady}
        onPointerMove={aim}
        onClick={(event) => {
          aim(event);
          sceneRef.current?.shoot();
        }}
      />
      <div className="page pointer-events-none relative flex h-full flex-col justify-between pb-7 pt-[min(56vw,40svh)] sm:pt-[min(16.8vw,35svh)] [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
        <div>{children}</div>
        {isReady && (
          <div className="relative z-10 flex flex-wrap items-center gap-x-4 gap-y-2">
            <button
              type="button"
              onClick={() => sceneRef.current?.shootAtRandom()}
              className="button bg-on-pool text-pool hover:bg-ball hover:text-on-ball"
            >
              Shoot
            </button>
            <button
              type="button"
              onClick={() => setIsPaused((wasPaused) => !wasPaused)}
              aria-label={isPaused ? "Play animation" : "Pause animation"}
              className="grid size-12 place-items-center rounded-full border-2 border-on-pool hover:bg-on-pool hover:text-pool"
            >
              <Icon name={isPaused ? "play" : "pause"} />
            </button>
            <p aria-live="polite" className="font-semibold tabular-nums">
              {describeScore(score)}
            </p>
          </div>
        )}
      </div>
    </>
  );
}
