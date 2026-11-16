import { useCallback, useEffect, useRef, type PointerEvent } from "react";
import { geoDistance, geoGraticule10, geoInterpolate, geoOrthographic, geoPath, type GeoPermissibleObjects } from "d3-geo";
import landUrl from "world-atlas/land-110m.json?url";

export interface GlobePlace {
  id: string;
  /** Label drawn next to the mark on the globe. */
  label: string;
  lon: number;
  lat: number;
  /** Which side of the mark the label prefers (defaults to right). */
  side?: "left" | "right";
}

type Rotation = [number, number];

const GRATICULE = geoGraticule10();
const SPHERE: GeoPermissibleObjects = { type: "Sphere" };
const MONO = 'ui-monospace, "Cascadia Code", SFMono-Regular, Consolas, Menlo, monospace';

/** Marks farther than this (radians) from the centre are too close to the limb to draw. */
const VISIBLE = 1.4;
/** Neighbouring marks (Haiti and the Dominican Republic) are held at least this far apart on screen. */
const MIN_GAP = 19;
const MAX_TILT = 75;
/** Flights never tip the globe further than this, so the far north is seen from the side, not from above. */
const FLY_TILT = 55;
/** Idle spin, degrees per millisecond. */
const IDLE = 0.0024;
/** Momentum decay time constant, milliseconds. */
const GLIDE = 380;

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const wrap = (lam: number) => ((((lam + 180) % 360) + 360) % 360) - 180;
const shortest = (from: number, to: number) => ((((to - from + 180) % 360) + 360) % 360) - 180;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** Where the globe comes to rest for a place: on it, leaning a little toward home so the whole route shows. */
const target = (p: GlobePlace, home?: GlobePlace): Rotation => {
  const [lon, lat] = home && home.id !== p.id ? geoInterpolate([p.lon, p.lat], [home.lon, home.lat])(0.16) : [p.lon, p.lat];
  return [-lon, -clamp(lat, -FLY_TILT, FLY_TILT)];
};

/**
 * The page's signature: an orthographic globe drawn in the site's map
 * language (paper sphere, faint graticule, navy coastlines, survey marks at
 * each place, a dashed route from home to the selected place).
 *
 * Coastlines and marks are painted to a canvas so a drag stays smooth on a
 * phone; each mark also has a real button laid over it for keyboard and
 * screen-reader users. Drag to spin (it keeps gliding after release), click
 * or tap a mark to select it. On touch a vertical swipe still scrolls the
 * page; a sideways drag takes the globe. It turns on its own until touched.
 * `data-rot` on the wrapper carries the current rotation for tests.
 */
export default function Globe({
  places,
  active,
  seq = 0,
  home,
  highlight = null,
  onSelect,
}: {
  places: GlobePlace[];
  active: string;
  /** Bump to fly to `active` again even when it has not changed. */
  seq?: number;
  /** The route is drawn from this place to the active one. */
  home?: string;
  /** A place to show as hovered (e.g. while its index entry is hovered). */
  highlight?: string | null;
  onSelect: (id: string) => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const btnRefs = useRef(new Map<string, HTMLButtonElement>());

  const initial = places.find((p) => p.id === active) ?? places[0];
  const s = useRef({
    rot: target(initial, places.find((p) => p.id === home)) as Rotation,
    size: 0,
    dpr: 1,
    land: null as GeoPermissibleObjects | null,
    colors: { paper: "", raised: "", ink: "", navy: "" },
    pts: new Map<string, [number, number]>(),
    hover: null as string | null,
    focus: null as string | null,
    pressed: null as string | null,
    touched: false,
    onScreen: true,
    reduced: false,
    drag: null as null | { id: number; x: number; y: number; sx: number; sy: number; moved: boolean; touch: boolean },
    samples: [] as { t: number; lam: number; phi: number }[],
    vel: null as null | [number, number],
    flight: null as null | { from: Rotation; d: Rotation; start: number; dur: number },
    /** How much of the route is drawn, 0 to 1. */
    arc: 1,
    arcAnim: null as null | { start: number; dur: number },
    raf: 0,
    last: 0,
  });
  const props = useRef({ places, active, home, highlight, onSelect });
  props.current = { places, active, home, highlight, onSelect };

  const draw = useCallback(() => {
    const st = s.current;
    const canvas = canvasRef.current;
    const wrapEl = wrapRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !wrapEl || !st.size) return;
    const { places, active, home, highlight } = props.current;
    const { size, dpr, colors } = st;
    const c = size / 2;
    const R = c - 2;
    const rgba = (triplet: string, a = 1) => `rgba(${triplet.trim().split(/\s+/).join(",")},${a})`;

    const projection = geoOrthographic().scale(R).translate([c, c]).rotate(st.rot).clipAngle(90);
    const path = geoPath(projection, ctx);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // Sphere, graticule, land, limb
    ctx.beginPath();
    path(SPHERE);
    ctx.fillStyle = rgba(colors.raised);
    ctx.fill();

    ctx.beginPath();
    path(GRATICULE);
    ctx.strokeStyle = rgba(colors.navy, 0.17);
    ctx.lineWidth = 0.6;
    ctx.stroke();

    if (st.land) {
      ctx.beginPath();
      path(st.land);
      ctx.fillStyle = rgba(colors.navy, 0.1);
      ctx.fill();
      ctx.strokeStyle = rgba(colors.navy, 0.62);
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }

    ctx.beginPath();
    path(SPHERE);
    ctx.strokeStyle = rgba(colors.navy, 0.5);
    ctx.lineWidth = 1;
    ctx.stroke();

    // The travelled route, home to the selected place, along the great circle.
    const from = places.find((p) => p.id === home);
    const to = places.find((p) => p.id === active);
    // Every trip, faintly, so the globe reads as a travel map even at rest.
    if (from) {
      ctx.beginPath();
      for (const p of places) {
        if (p.id === from.id || p.id === to?.id) continue;
        path({ type: "LineString", coordinates: [[from.lon, from.lat], [p.lon, p.lat]] });
      }
      ctx.strokeStyle = rgba(colors.navy, 0.3);
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }
    if (from && to && from.id !== to.id && st.arc > 0) {
      const along = geoInterpolate([from.lon, from.lat], [to.lon, to.lat]);
      const steps = 48;
      const coords: [number, number][] = [];
      for (let i = 0; i <= steps; i++) coords.push(along((i / steps) * st.arc));
      ctx.beginPath();
      path({ type: "LineString", coordinates: coords });
      ctx.setLineDash([0.5, 5.5]);
      ctx.strokeStyle = rgba(colors.navy, 0.9);
      ctx.lineWidth = 1.7;
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Mark positions, with close neighbours eased apart so both stay legible and tappable.
    const centre: [number, number] = [-st.rot[0], -st.rot[1]];
    const pts = new Map<string, [number, number]>();
    for (const p of places) {
      if (geoDistance([p.lon, p.lat], centre) > VISIBLE) continue;
      const pt = projection([p.lon, p.lat]);
      if (pt) pts.set(p.id, [pt[0], pt[1]]);
    }
    const ids = [...pts.keys()];
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        const a = pts.get(ids[i])!;
        const b = pts.get(ids[j])!;
        const dx = b[0] - a[0];
        const dy = b[1] - a[1];
        const d = Math.hypot(dx, dy);
        if (d >= MIN_GAP) continue;
        const ux = d > 0.01 ? dx / d : 1;
        const uy = d > 0.01 ? dy / d : 0;
        const push = (MIN_GAP - d) / 2;
        a[0] -= ux * push;
        a[1] -= uy * push;
        b[0] += ux * push;
        b[1] += uy * push;
      }
    }
    st.pts = pts;

    const lit = (id: string) => id === st.hover || id === st.focus || id === highlight;

    for (const p of places) {
      const pt = pts.get(p.id);
      if (!pt) continue;
      const [x, y] = pt;
      const isActive = p.id === active;
      const isLit = lit(p.id);
      const isPressed = p.id === st.pressed;
      if (isActive) {
        ctx.beginPath();
        ctx.arc(x, y, 10, 0, Math.PI * 2);
        ctx.strokeStyle = rgba(colors.navy, 0.5);
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      const solid = isActive || isPressed;
      ctx.beginPath();
      ctx.arc(x, y, isActive ? 5.5 : isLit ? 6.5 : 4.5, 0, Math.PI * 2);
      ctx.fillStyle = rgba(solid ? colors.navy : colors.paper);
      ctx.fill();
      ctx.strokeStyle = rgba(colors.navy);
      ctx.lineWidth = isLit && !isActive ? 2 : 1.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, 1.7, 0, Math.PI * 2);
      ctx.fillStyle = rgba(solid ? colors.paper : colors.navy);
      ctx.fill();
    }

    // Labels: only the selected place and the one under the pointer or focus.
    ctx.font = `13px ${MONO}`;
    ctx.textBaseline = "middle";
    for (const p of places) {
      const pt = pts.get(p.id);
      if (!pt || !(p.id === active || lit(p.id))) continue;
      const [x, y] = pt;
      let left = p.side === "left";
      if (x > c + R * 0.42) left = true;
      else if (x < c - R * 0.42) left = false;
      // Clear of the active ring, or of the focus outline on the button.
      const off = p.id === st.focus ? 24 : p.id === active ? 17 : 14;
      // Never let a label run off the canvas: measure it and take the other side if it would.
      const w = ctx.measureText(p.label).width;
      // A label pushed off its own side also lifts above the mark, clear of a close neighbour.
      let lift = 0;
      if (!left && x + off + w > size - 6) {
        left = true;
        lift = 19;
      } else if (left && x - off - w < 6) {
        left = false;
        lift = 19;
      }
      ctx.textAlign = left ? "right" : "left";
      const tx = lift ? (left ? x + 8 : x - 8) : left ? x - off : x + off;
      ctx.lineWidth = 4;
      ctx.strokeStyle = rgba(colors.raised, 0.94);
      ctx.strokeText(p.label, tx, y + 0.5 - lift);
      ctx.fillStyle = rgba(colors.ink);
      ctx.fillText(p.label, tx, y + 0.5 - lift);
    }

    // Keep the real buttons sitting on their marks.
    for (const p of places) {
      const el = btnRefs.current.get(p.id);
      if (!el) continue;
      const pt = pts.get(p.id);
      if (pt) {
        el.style.transform = `translate(${pt[0].toFixed(1)}px, ${pt[1].toFixed(1)}px)`;
        el.style.visibility = "visible";
      } else {
        // A focused mark that turns out of view hands focus to the globe, so the arrow keys keep working.
        if (el === document.activeElement) wrapEl.focus({ preventScroll: true });
        el.style.visibility = "hidden";
      }
    }

    wrapEl.dataset.rot = `${st.rot[0].toFixed(2)},${st.rot[1].toFixed(2)}`;
  }, []);

  const frame = useCallback(
    (now: number) => {
      const st = s.current;
      st.raf = 0;
      const dt = Math.min(48, st.last ? now - st.last : 16);
      st.last = now;
      let again = false;

      if (st.flight) {
        const f = st.flight;
        const t = clamp((now - f.start) / f.dur, 0, 1);
        const k = ease(t);
        st.rot = [wrap(f.from[0] + f.d[0] * k), f.from[1] + f.d[1] * k];
        if (t < 1) again = true;
        else st.flight = null;
      } else if (st.vel) {
        const [vl, vp] = st.vel;
        const phi = st.rot[1] + vp * dt;
        st.rot = [wrap(st.rot[0] + vl * dt), clamp(phi, -MAX_TILT, MAX_TILT)];
        const decay = Math.exp(-dt / GLIDE);
        st.vel = [vl * decay, phi === st.rot[1] ? vp * decay : 0];
        if (Math.hypot(st.vel[0], st.vel[1]) > 0.004) again = true;
        else st.vel = null;
      } else if (!st.touched && !st.drag && !st.reduced && st.onScreen && !document.hidden) {
        st.rot = [wrap(st.rot[0] - IDLE * dt), st.rot[1]];
        again = true;
      }

      if (st.arcAnim) {
        const t = clamp((now - st.arcAnim.start) / st.arcAnim.dur, 0, 1);
        st.arc = ease(t);
        if (t < 1) again = true;
        else st.arcAnim = null;
      }

      draw();
      if (again) st.raf = requestAnimationFrame(frame);
      else st.last = 0;
    },
    [draw],
  );

  const kick = useCallback(() => {
    const st = s.current;
    if (!st.raf) st.raf = requestAnimationFrame(frame);
  }, [frame]);

  // Size, colours, theme, visibility.
  useEffect(() => {
    const st = s.current;
    const el = wrapRef.current;
    const canvas = canvasRef.current;
    if (!el || !canvas) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    st.reduced = mq.matches;

    const readColors = () => {
      const cs = getComputedStyle(el);
      st.colors = {
        paper: cs.getPropertyValue("--c-paper"),
        raised: cs.getPropertyValue("--c-raised"),
        ink: cs.getPropertyValue("--c-ink"),
        navy: cs.getPropertyValue("--c-navy"),
      };
    };
    const resize = () => {
      const size = el.clientWidth;
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      if (size === st.size && dpr === st.dpr) return;
      st.size = size;
      st.dpr = dpr;
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
      draw();
    };
    readColors();
    resize();
    kick();

    const ro = new ResizeObserver(resize);
    ro.observe(el);
    const mo = new MutationObserver(() => {
      readColors();
      draw();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
    const io = new IntersectionObserver(([e]) => {
      st.onScreen = e.isIntersecting;
      if (e.isIntersecting) kick();
    });
    io.observe(el);
    const onVis = () => !document.hidden && kick();
    document.addEventListener("visibilitychange", onVis);
    const onMq = () => {
      st.reduced = mq.matches;
      kick();
    };
    mq.addEventListener("change", onMq);

    return () => {
      ro.disconnect();
      mo.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      mq.removeEventListener("change", onMq);
      cancelAnimationFrame(st.raf);
      st.raf = 0;
    };
  }, [draw, kick]);

  // Coastlines: Natural Earth 1:110m, fetched once. The sphere draws without them.
  useEffect(() => {
    let alive = true;
    Promise.all([fetch(landUrl).then((r) => r.json()), import("topojson-client")])
      .then(([topo, { feature }]) => {
        if (!alive) return;
        s.current.land = feature(topo, topo.objects.land) as unknown as GeoPermissibleObjects;
        draw();
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [draw]);

  // Fly to the selected place, the short way round. Skipped on mount so the
  // default selection does not end the idle spin.
  const lastActive = useRef(active);
  const lastSeq = useRef(seq);
  useEffect(() => {
    // Compared against the last pick (not a mounted flag) so it also holds under StrictMode's double effect.
    if (lastActive.current === active && lastSeq.current === seq) return;
    lastSeq.current = seq;
    const st = s.current;
    const p = places.find((x) => x.id === active);
    if (!p) return;
    const changed = lastActive.current !== active;
    lastActive.current = active;
    st.touched = true;
    st.vel = null;
    const to = target(p, places.find((x) => x.id === home));
    const d: Rotation = [shortest(st.rot[0], to[0]), to[1] - st.rot[1]];
    const now = performance.now();
    if (st.reduced) {
      st.rot = to;
      st.flight = null;
      st.arc = 1;
      st.arcAnim = null;
      draw();
      return;
    }
    const dur = clamp(420 + Math.hypot(d[0], d[1]) * 9, 520, 1500);
    st.flight = { from: [st.rot[0], st.rot[1]], d, start: now, dur };
    if (changed) {
      st.arc = 0;
      st.arcAnim = { start: now + dur * 0.25, dur: Math.max(500, dur * 0.85) };
    }
    kick();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, seq]);

  useEffect(() => {
    draw();
  }, [highlight, draw]);

  const hit = (e: PointerEvent<HTMLDivElement>): string | null => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const reach = e.pointerType === "mouse" ? 16 : 24;
    let best: string | null = null;
    let bestD = reach;
    for (const [id, pt] of s.current.pts) {
      const d = Math.hypot(pt[0] - x, pt[1] - y);
      if (d <= bestD) {
        bestD = d;
        best = id;
      }
    }
    return best;
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.isPrimary || (e.pointerType === "mouse" && e.button !== 0)) return;
    const st = s.current;
    const rect = e.currentTarget.getBoundingClientRect();
    const c = st.size / 2;
    // The corners of the square are not the globe.
    if (Math.hypot(e.clientX - rect.left - c, e.clientY - rect.top - c) > c + 6) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* the pointer is already gone */
    }
    st.drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      sx: e.clientX,
      sy: e.clientY,
      moved: false,
      touch: e.pointerType !== "mouse",
    };
    st.samples = [{ t: e.timeStamp, lam: st.rot[0], phi: st.rot[1] }];
    st.touched = true;
    st.flight = null;
    st.vel = null;
    st.pressed = hit(e);
    if (st.pressed && e.pointerType !== "mouse") st.hover = st.pressed;
    draw();
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const st = s.current;
    const d = st.drag;
    if (!d) {
      if (e.pointerType !== "mouse") return;
      const h = hit(e);
      if (h !== st.hover) {
        st.hover = h;
        e.currentTarget.style.cursor = h ? "pointer" : "";
        draw();
      }
      return;
    }
    if (d.id !== e.pointerId) return;
    if (!d.moved) {
      const mx = Math.abs(e.clientX - d.sx);
      const my = Math.abs(e.clientY - d.sy);
      if (Math.hypot(mx, my) < (d.touch ? 8 : 4)) return;
      // A touch that sets off vertically is the page scrolling; the browser is about to take it.
      if (d.touch && my > mx) return;
      d.moved = true;
      d.x = e.clientX;
      d.y = e.clientY;
      st.pressed = null;
      st.hover = null;
      e.currentTarget.style.cursor = "grabbing";
    }
    const k = 180 / (Math.PI * (st.size / 2 - 2));
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    d.x = e.clientX;
    d.y = e.clientY;
    st.rot = [wrap(st.rot[0] + dx * k), clamp(st.rot[1] - dy * k, -MAX_TILT, MAX_TILT)];
    st.samples.push({ t: e.timeStamp, lam: st.rot[0], phi: st.rot[1] });
    if (st.samples.length > 8) st.samples.shift();
    kick();
  };

  const endDrag = (e: PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const st = s.current;
    const d = st.drag;
    if (!d || d.id !== e.pointerId) return;
    st.drag = null;
    e.currentTarget.style.cursor = "";
    const pressed = st.pressed;
    st.pressed = null;
    if (d.touch) st.hover = null;
    if (cancelled) {
      // The browser took the gesture (a vertical swipe scrolling the page).
      draw();
      return;
    }
    if (!d.moved) {
      const h = hit(e);
      draw();
      if (h && h === pressed) props.current.onSelect(h);
      return;
    }
    // Momentum from the last ~90ms of the drag.
    const lastS = st.samples[st.samples.length - 1];
    const first = st.samples.find((q) => lastS.t - q.t <= 90) ?? lastS;
    const span = lastS.t - first.t;
    if (!st.reduced && span > 8 && e.timeStamp - lastS.t < 60) {
      let vl = shortest(first.lam, lastS.lam) / span;
      let vp = (lastS.phi - first.phi) / span;
      const speed = Math.hypot(vl, vp);
      const cap = 0.9;
      if (speed > cap) {
        vl *= cap / speed;
        vp *= cap / speed;
      }
      if (speed > 0.02) st.vel = [vl, vp];
    }
    kick();
  };

  return (
    <div
      ref={wrapRef}
      role="group"
      tabIndex={-1}
      aria-label="Globe of the places on this page"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(e) => endDrag(e, false)}
      onPointerCancel={(e) => endDrag(e, true)}
      onPointerLeave={(e) => {
        const st = s.current;
        if (st.drag || !st.hover) return;
        st.hover = null;
        e.currentTarget.style.cursor = "";
        draw();
      }}
      className="relative aspect-square w-full cursor-grab select-none !rounded-full [-webkit-tap-highlight-color:transparent] [touch-action:pan-y]"
    >
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 block h-full w-full" />
      {places.map((p) => (
        <button
          key={p.id}
          type="button"
          ref={(el) => {
            if (el) btnRefs.current.set(p.id, el);
            else btnRefs.current.delete(p.id);
          }}
          aria-label={p.label}
          aria-current={p.id === active ? "true" : undefined}
          onClick={() => onSelect(p.id)}
          onFocus={(e) => {
            // Only a keyboard focus lights the mark; a pointer has its own hover.
            if (!e.currentTarget.matches(":focus-visible")) return;
            s.current.focus = p.id;
            s.current.touched = true;
            draw();
          }}
          onBlur={() => {
            s.current.focus = null;
            draw();
          }}
          style={{ visibility: "hidden" }}
          className="pointer-events-none absolute left-0 top-0 -ml-[15px] -mt-[15px] h-[30px] w-[30px] !rounded-full focus-visible:outline-offset-0"
        />
      ))}
    </div>
  );
}
