"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight, Pause, Play, Plus } from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";
import { useDisplayPrice } from "@/hooks/use-display-price";
import { BLUR_DATA_URL } from "@/lib/image";
import "./showcase-3d.css";

export type ShowcasePiece = {
  id: string;
  name: string;
  href: string;
  image: string | null;
  seller: string;
  priceMxnCents: number;
};

export type ShowcaseLook = {
  id: string;
  name: string;
  image: string;
  pieces: ShowcasePiece[];
  /** Destino del botón del panel. */
  href: string;
  cta: string;
};

const SPEED_MS = 5000;
const STIFFNESS = 95;
const DAMPING = 2 * Math.sqrt(STIFFNESS);

const mod = (value: number, size: number) => ((value % size) + size) % size;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function PieceRow({ piece, number, locale }: { piece: ShowcasePiece; number: number; locale: string }) {
  const price = useDisplayPrice(piece.priceMxnCents, locale);
  return (
    <li className="sc3d__item" style={{ "--i": number } as React.CSSProperties}>
      <Link href={piece.href} className="sc3d__row">
        <span className="sc3d__thumb">
          {piece.image ? <Image src={piece.image} alt="" fill sizes="92px" /> : null}
          <span className="sc3d__num" aria-hidden>
            {number}
          </span>
        </span>
        <span className="sc3d__info">
          <span className="sc3d__seller">{piece.seller}</span>
          <span className="sc3d__name">{piece.name}</span>
          <span className="sc3d__price">{price}</span>
        </span>
        <Plus className="sc3d__plus" aria-hidden strokeWidth={1.3} />
      </Link>
    </li>
  );
}

/**
 * Pasarela 3D: las fotos giran en un anillo con profundidad y el panel muestra las piezas
 * de la que está al frente. Solo presenta y enlaza; no toca carrito, sesión ni datos.
 */
export function Showcase3D({
  looks,
  locale,
  panelTitle,
  label,
  children,
}: {
  looks: ShowcaseLook[];
  locale: string;
  panelTitle: string;
  /** Nombre accesible del carrusel. */
  label: string;
  /** Título y acciones sobre el escenario. */
  children: React.ReactNode;
}) {
  const es = locale !== "en";
  const router = useRouter();
  const count = looks.length;
  const bodies = count * Math.ceil(8 / count);

  // Cuerpo del anillo que está al frente (hay copias, por eso no basta con el número de look).
  const [frontBody, setFrontBody] = useState(0);
  const index = frontBody % count;
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLSpanElement>(null);
  const bodyRefs = useRef<(HTMLDivElement | null)[]>([]);
  const motion = useRef({ cur: -0.6, target: 0, vel: 0, frame: 0, last: 0, width: 0, height: 0, cardW: 0 });
  const drag = useRef<{ id: number; x: number; y: number; t: number; on: boolean; lastX: number; lastT: number; speed: number } | null>(null);
  const suppressClick = useRef(false);
  const kickRef = useRef<() => void>(() => {});

  const moveTo = useCallback(
    (target: number) => {
      motion.current.target = target;
      setFrontBody(mod(Math.round(target), bodies));
      kickRef.current();
    },
    [bodies]
  );
  const step = (delta: number) => moveTo(Math.round(motion.current.target) + delta);
  const go = (look: number) => {
    let delta = mod(look - index, count);
    if (delta > count / 2) delta -= count;
    step(delta);
  };

  // Motor de la animación: escribe directo en el DOM, sin volver a pintar React en cada cuadro.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const state = motion.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    function render() {
      const { width: W, height: H, cardW } = state;
      if (!W) return;
      const phone = W < 600;
      for (let a = 0; a < bodies; a++) {
        const el = bodyRefs.current[a];
        if (!el) continue;
        let x: number, bottom: number, scale: number, opacity: number, blur: number, turn: number;

        if (phone) {
          // Móvil: fila en diagonal hacia el fondo.
          let k = mod(a - state.cur, bodies);
          if (k > bodies - 1) k -= bodies;
          x = W * (0.4 + (k < 0 ? 0.62 * k : 0.34 * k));
          bottom = 40 + 22 * Math.max(0, k);
          scale = k < 0 ? 1 - 0.14 * k : Math.pow(0.76, k);
          opacity = k < 0 ? clamp(1 + 1.05 * k, 0, 1) : k <= 3 ? 1 - 0.13 * k : Math.max(0, 0.61 * (4 - k));
          // Sin desenfoque: recalcularlo en cada cuadro atora los teléfonos.
          blur = 0;
          turn = -clamp(k, -1, 2) * 9;
        } else {
          // Escritorio: anillo 3D.
          const slot = (Math.PI * 2) / bodies;
          let phi = mod((a - state.cur) * slot, Math.PI * 2);
          if (phi > Math.PI) phi -= Math.PI * 2;
          const radius = 0.62 * W;
          const perspective = 1.65 * W;
          const persp = perspective / (perspective + radius * (1 - Math.cos(phi)));
          const places = Math.abs(phi) / slot;
          scale = persp * (1 + 0.08 * clamp(1 - places, 0, 1));
          x = W / 2 + radius * Math.sin(phi) * persp;
          const floor = H - 34;
          const horizon = 0.36 * H;
          bottom = H - (horizon + (floor - horizon) * persp);
          blur = places <= 1 ? 1.8 * places : Math.min(1.8 + (places - 1) * 2, 6.5);
          opacity = clamp((Math.cos(phi) + 0.55) / 0.3, 0, 1);
          turn = -clamp(phi, -1.6, 1.6) * (180 / Math.PI) * 0.42;
        }

        if (x + (cardW * scale) / 2 < -4 || x - (cardW * scale) / 2 > W + 4) opacity = 0;
        el.style.transform = `translate3d(${x}px, ${-bottom}px, 0) translateX(-50%) perspective(1400px) rotateY(${turn}deg) scale(${scale})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.visibility = opacity < 0.01 ? "hidden" : "visible";
        el.style.pointerEvents = opacity < 0.5 ? "none" : "auto";
        el.style.zIndex = String(Math.round(scale * 1000));
        el.style.filter = blur > 0.05 ? `blur(${blur.toFixed(1)}px)` : "";
      }
    }

    function tick(now: number) {
      state.frame = 0;
      const dt = state.last ? Math.min(0.034, (now - state.last) / 1000) : 1 / 60;
      state.last = now;
      if (reduced.matches) {
        state.cur = state.target;
        state.vel = 0;
      } else {
        const h = dt / 3;
        for (let i = 0; i < 3; i++) {
          state.vel += (-STIFFNESS * (state.cur - state.target) - DAMPING * state.vel) * h;
          state.cur += state.vel * h;
        }
      }
      const settled = Math.abs(state.cur - state.target) <= 0.0005 && Math.abs(state.vel) <= 0.0005;
      if (settled) {
        state.cur = state.target;
        state.last = 0;
      }
      render();
      if (!settled || drag.current?.on) state.frame = requestAnimationFrame(tick);
    }

    function kick() {
      if (!state.frame) state.frame = requestAnimationFrame(tick);
    }

    function measure() {
      state.width = stage!.clientWidth;
      state.height = stage!.clientHeight;
      const phone = state.width < 600;
      // En el teléfono no hay giro de entrada: la foto del frente ya se ve desde el servidor.
      if (phone && state.cur < 0 && state.target === 0) state.cur = 0;
      const cardH = phone
        ? Math.min(state.height - 64, (state.width * 0.62) / 0.75)
        : Math.min((state.height - 52) / 1.08, (state.width * 0.36) / 0.75);
      state.cardW = Math.max(150, cardH) * 0.75;
      stage!.style.setProperty("--sc3d-h", `${Math.round(Math.max(200, cardH))}px`);
      render();
      kick();
    }

    kickRef.current = kick;
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    measure();

    return () => {
      observer.disconnect();
      cancelAnimationFrame(state.frame);
      state.frame = 0;
      state.last = 0;
      kickRef.current = () => {};
    };
  }, [bodies]);

  // Con las animaciones del sistema apagadas el anillo no gira: cada cambio entra con un fundido.
  // El avance automático sigue activo y el botón de pausa lo detiene.
  const firstFront = useRef(true);
  useEffect(() => {
    if (firstFront.current) {
      firstFront.current = false;
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      stageRef.current?.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 600, easing: "ease-out" });
    }
  }, [frontBody]);

  // Avance cada 5 s; se detiene con el puntero o el foco encima, fuera de pantalla o en otra pestaña.
  const running = playing && !held;
  useEffect(() => {
    const section = sectionRef.current;
    if (!running || !section) return;
    let visible = true;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    observer.observe(section);
    const timer = window.setInterval(() => {
      if (visible && !document.hidden && !drag.current?.on) moveTo(Math.round(motion.current.target) + 1);
    }, SPEED_MS);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, [running, frontBody, moveTo]);

  // Cursor "Arrastrar / Ver" con inercia, solo con ratón.
  useEffect(() => {
    const stage = stageRef.current;
    const cursor = cursorRef.current;
    if (!stage || !cursor) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const ease = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 0.18;
    let x = 0;
    let y = 0;
    let tx = 0;
    let ty = 0;
    let frame = 0;
    const follow = () => {
      x += (tx - x) * ease;
      y += (ty - y) * ease;
      cursor.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      frame = Math.abs(tx - x) + Math.abs(ty - y) > 0.2 ? requestAnimationFrame(follow) : 0;
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const rect = stage.getBoundingClientRect();
      tx = event.clientX - rect.left;
      ty = event.clientY - rect.top;
      if (!cursor.classList.contains("is-on")) {
        x = tx;
        y = ty;
        cursor.classList.add("is-on");
      }
      cursor.classList.toggle("is-view", !!(event.target as HTMLElement).closest("[data-front]"));
      if (!frame) frame = requestAnimationFrame(follow);
    };
    const leave = () => cursor.classList.remove("is-on", "is-view");
    stage.classList.add("has-cursor");
    stage.addEventListener("pointermove", move);
    stage.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      stage.classList.remove("has-cursor");
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerleave", leave);
    };
  }, []);

  function onPointerDown(event: React.PointerEvent) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    suppressClick.current = false;
    drag.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      t: motion.current.target,
      on: false,
      lastX: event.clientX,
      lastT: event.timeStamp,
      speed: 0,
    };
  }

  function onPointerMove(event: React.PointerEvent) {
    const d = drag.current;
    if (!d || d.id !== event.pointerId) return;
    if (event.pointerType === "mouse" && event.buttons === 0) return onPointerUp(event);
    const dx = event.clientX - d.x;
    const dy = event.clientY - d.y;
    if (!d.on) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
        drag.current = null;
        return;
      }
      if (Math.abs(dx) <= 8 || Math.abs(dx) <= 1.2 * Math.abs(dy)) return;
      d.on = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.classList.add("is-dragging");
    }
    const elapsed = event.timeStamp - d.lastT;
    if (elapsed > 0) d.speed = (event.clientX - d.lastX) / elapsed;
    d.lastX = event.clientX;
    d.lastT = event.timeStamp;
    const unit = Math.max(120, 0.3 * motion.current.width);
    motion.current.target = d.t - dx / unit;
    kickRef.current();
  }

  function onPointerUp(event: React.PointerEvent) {
    const d = drag.current;
    drag.current = null;
    if (!d || !d.on) return;
    event.currentTarget.classList.remove("is-dragging");
    suppressClick.current = true;
    const from = Math.round(d.t);
    const unit = Math.max(120, 0.3 * motion.current.width);
    let next = Math.round(motion.current.target - (d.speed * 160) / unit);
    if (next === from && Math.abs(d.speed) > 0.3) next = from - Math.sign(d.speed);
    moveTo(clamp(next, from - 2, from + 2));
  }

  /** La foto del frente abre su página; las demás solo pasan al frente. */
  function onBodyClick(event: React.MouseEvent, body: number) {
    // Ctrl/⌘ + clic conserva su comportamiento de siempre (abrir en otra pestaña).
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    if (suppressClick.current) return;
    let places = mod(body - Math.round(motion.current.target), bodies);
    if (places > bodies / 2) places -= bodies;
    if (places === 0) router.push(looks[body % count].pieces[0]?.href ?? looks[body % count].href);
    else step(places);
  }

  const look = looks[index];
  const front = (body: number) => body === frontBody;

  return (
    <section
      ref={sectionRef}
      className="sc3d"
      aria-roledescription={es ? "carrusel" : "carousel"}
      aria-label={label}
      onFocus={(event) => setHeld(event.target.matches(":focus-visible"))}
      onBlur={() => setHeld(false)}
    >
      <div className="sc3d__left">
        <div className="sc3d__head">{children}</div>

        <div
          ref={stageRef}
          className="sc3d__stage"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={(event) => {
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
            event.preventDefault();
            step(event.key === "ArrowRight" ? 1 : -1);
          }}
        >
          {Array.from({ length: bodies }, (_, body) => {
            const item = looks[body % count];
            return (
              <div
                key={body}
                ref={(el) => {
                  bodyRefs.current[body] = el;
                }}
                className="sc3d__body"
                aria-hidden={front(body) ? undefined : true}
              >
                <span className="sc3d__shadow" />
                <a
                  href={`/${locale}${item.pieces[0]?.href ?? item.href}`}
                  className="sc3d__figure"
                  data-front={front(body) ? "" : undefined}
                  tabIndex={front(body) ? 0 : -1}
                  draggable={false}
                  onClick={(event) => onBodyClick(event, body)}
                >
                  <Image
                    src={item.image}
                    alt={item.pieces[0]?.name ?? item.name}
                    fill
                    sizes="(min-width: 750px) 420px, 62vw"
                    loading={body === 0 || body === bodies - 1 ? "eager" : "lazy"}
                    fetchPriority={body === 0 ? "high" : "auto"}
                    placeholder="blur"
                    blurDataURL={BLUR_DATA_URL}
                    draggable={false}
                  />
                </a>
              </div>
            );
          })}
          <span key={index} className="sc3d__sweep" aria-hidden />
          <span ref={cursorRef} className="sc3d__cursor" aria-hidden>
            <span className="sc3d__cursor-in">
              <span className="sc3d__cursor-drag">{es ? "Gira" : "Drag"}</span>
              <span className="sc3d__cursor-view">{es ? "Ver" : "View"}</span>
            </span>
          </span>
        </div>

        <div className="sc3d__controls">
          <button type="button" className="sc3d__icon is-prev" onClick={() => step(-1)} aria-label={es ? "Anterior" : "Previous"}>
            <ArrowRight className="rotate-180" strokeWidth={1.3} />
          </button>
          <div className="sc3d__ticks">
            {looks.map((item, i) => (
              <button
                key={item.id}
                type="button"
                className={`sc3d__tick${i < index ? " is-past" : ""}${i === index && running ? " is-run" : ""}`}
                aria-current={i === index}
                aria-label={`${String(i + 1).padStart(2, "0")} ${item.name}`}
                onClick={() => go(i)}
              >
                <span className="sc3d__bar" />
                <span className="sc3d__tick-label">
                  {String(i + 1).padStart(2, "0")}
                  <span className="sc3d__tick-name">{`\u00a0\u00a0${item.name}`}</span>
                </span>
              </button>
            ))}
          </div>
          <button
            type="button"
            className="sc3d__icon"
            onClick={() => setPlaying((value) => !value)}
            aria-pressed={playing}
            aria-label={es ? "Reproducción automática" : "Autoplay"}
          >
            {playing ? <Pause strokeWidth={1.3} /> : <Play strokeWidth={1.3} />}
          </button>
          <button type="button" className="sc3d__icon is-next" onClick={() => step(1)} aria-label={es ? "Siguiente" : "Next"}>
            <ArrowRight strokeWidth={1.3} />
          </button>
        </div>
        <span className="sr-only" aria-live={running ? "off" : "polite"}>
          {look.name}
        </span>
      </div>

      <div className="sc3d__panel" onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)}>
        <div className="sc3d__panel-head">
          <p className="sc3d__panel-title">{panelTitle}</p>
          <p className="sc3d__panel-count">{look.name}</p>
        </div>
        <ul key={look.id} className="sc3d__items">
          {look.pieces.map((piece, i) => (
            <PieceRow key={piece.id} piece={piece} number={i + 1} locale={locale} />
          ))}
        </ul>
        <div className="sc3d__foot">
          <Link href={look.href} className="sc3d__cta">
            {look.cta}
            <ArrowRight aria-hidden strokeWidth={1.4} />
          </Link>
        </div>
      </div>
    </section>
  );
}
