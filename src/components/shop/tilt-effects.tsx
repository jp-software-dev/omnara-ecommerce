"use client";

import { useEffect } from "react";

const MAX_DEGREES = 6;

/**
 * Un solo escucha para todo el sitio: inclina el elemento .tilt-3d bajo el ratón.
 * No hace nada en pantallas táctiles ni si se pide reducir el movimiento.
 */
export function TiltEffects() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    let current: HTMLElement | null = null;

    const reset = () => {
      current?.style.removeProperty("--tilt-x");
      current?.style.removeProperty("--tilt-y");
      current = null;
    };
    const move = (event: PointerEvent) => {
      const target = (event.target as Element).closest?.<HTMLElement>(".tilt-3d") ?? null;
      if (target !== current) reset();
      if (!target) return;
      current = target;
      const rect = target.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      target.style.setProperty("--tilt-x", `${(-y * MAX_DEGREES).toFixed(2)}deg`);
      target.style.setProperty("--tilt-y", `${(x * MAX_DEGREES).toFixed(2)}deg`);
    };

    document.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", reset);
    return () => {
      reset();
      document.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", reset);
    };
  }, []);

  return null;
}
