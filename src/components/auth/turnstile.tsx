"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef, useState } from "react";

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

type TurnstileApi = {
  render: (element: HTMLElement, options: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

/**
 * Anti-bots de Cloudflare Turnstile. Sin NEXT_PUBLIC_TURNSTILE_SITE_KEY no dibuja nada y
 * `token` queda indefinido. Supabase Auth valida el token cuando el CAPTCHA está activado en
 * su panel. Cada token sirve una vez: llama a `reset` después de usarlo.
 */
export function useTurnstile() {
  const container = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const [ready, setReady] = useState(false);
  const [token, setToken] = useState<string>();

  useEffect(() => {
    if (!SITE_KEY || !ready || !container.current || !window.turnstile) return;
    const id = window.turnstile.render(container.current, {
      sitekey: SITE_KEY,
      callback: (value: string) => setToken(value),
      "expired-callback": () => setToken(undefined),
    });
    widgetId.current = id;
    return () => window.turnstile?.remove(id);
  }, [ready]);

  const reset = useCallback(() => {
    setToken(undefined);
    if (widgetId.current) window.turnstile?.reset(widgetId.current);
  }, []);

  const widget = SITE_KEY ? (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="lazyOnload"
        onReady={() => setReady(true)}
      />
      <div ref={container} />
    </>
  ) : null;

  return { token, reset, widget, pending: Boolean(SITE_KEY) && !token };
}
