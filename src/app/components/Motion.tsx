"use client";

import { useEffect, useRef } from "react";

/* Motion that sits on top of the page: the live-signal field behind the hero,
   the cursor label over project frames, buttons that lean toward the pointer,
   the reading-progress line and the counting figures. All of it is skipped
   when the visitor prefers reduced motion. */
export function Motion() {
  const cur = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Phones in battery-saver mode report "reduce motion". They still get the
    // signal field, the counters and the progress line, which change colour and
    // numbers in place; only effects that move things across the screen stop.
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const touch = !window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const stops: (() => void)[] = [];
    const root = document.documentElement;

    /* ---- Reading progress along the top bar ---- */
    const nav = document.querySelector<HTMLElement>(".nav");
    let progQueued = false;
    const setProg = () => {
      progQueued = false;
      const max = root.scrollHeight - window.innerHeight;
      nav?.style.setProperty("--prog", max > 0 ? (window.scrollY / max).toFixed(4) : "0");
    };
    const onScroll = () => {
      if (!progQueued) {
        progQueued = true;
        requestAnimationFrame(setProg);
      }
    };
    setProg();
    window.addEventListener("scroll", onScroll, { passive: true });
    stops.push(() => window.removeEventListener("scroll", onScroll));

    /* ---- Scroll-linked motion ----
       Each tracked element gets two numbers as it crosses the screen:
       --p runs 0 to 1 over its whole pass, --e runs 0 to 1 as it arrives.
       The stylesheet turns those into movement, so it follows the finger. */
    document.querySelectorAll<HTMLElement>(".case-sum, .about-body p:first-child, .scrub").forEach((el) => {
      const text = el.textContent ?? "";
      const words = text.split(/\s+/).filter(Boolean);
      if (words.length < 4) return;
      el.setAttribute("aria-label", text);
      el.style.setProperty("--n", String(words.length));
      el.textContent = "";
      words.forEach((w, i) => {
        const span = document.createElement("span");
        span.className = "w";
        span.setAttribute("aria-hidden", "true");
        span.style.setProperty("--i", String(i));
        span.textContent = w;
        el.append(span, " ");
      });
      el.classList.add("scrub-on");
    });
    const linked = new Set<HTMLElement>();
    const near = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) linked.add(e.target as HTMLElement);
          else linked.delete(e.target as HTMLElement);
        });
        queueLinked();
      },
      { rootMargin: "15% 0px 15% 0px" }
    );
    let linkedQueued = false;
    const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
    const setLinked = () => {
      linkedQueued = false;
      const vh = window.innerHeight;
      linked.forEach((el) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--p", clamp((vh - r.top) / (vh + r.height)).toFixed(3));
        el.style.setProperty("--e", clamp((vh * 0.92 - r.top) / (vh * 0.5)).toFixed(3));
      });
    };
    function queueLinked() {
      if (!linkedQueued) {
        linkedQueued = true;
        requestAnimationFrame(setLinked);
      }
    }
    document
      .querySelectorAll<HTMLElement>(
        ".band, .case-media, .scrub-on, .figures, .hire, .sec-pine .wrap, .more, .wavy, .deck"
      )
      .forEach((el) => {
        el.classList.add("linked");
        near.observe(el);
      });
    window.addEventListener("scroll", queueLinked, { passive: true });
    window.addEventListener("resize", queueLinked);
    stops.push(() => {
      near.disconnect();
      window.removeEventListener("scroll", queueLinked);
      window.removeEventListener("resize", queueLinked);
    });

    /* ---- Figures roll into place digit by digit, like a counter wheel ---- */
    document.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
      const value = el.dataset.count ?? "";
      if (!/^\d+$/.test(value)) return;
      el.setAttribute("aria-label", value);
      el.textContent = "";
      el.classList.add("odo");
      [...value].forEach((ch, k) => {
        const col = document.createElement("span");
        col.className = "odo-col";
        col.setAttribute("aria-hidden", "true");
        const reel = document.createElement("span");
        reel.className = "odo-reel";
        reel.style.setProperty("--d", ch);
        reel.style.setProperty("--k", String(k));
        for (let n = 0; n < 10; n += 1) {
          const b = document.createElement("b");
          b.textContent = String(n);
          reel.append(b);
        }
        col.append(reel);
        el.append(col);
      });
    });
    const counted = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          counted.unobserve(e.target);
          e.target.classList.add("odo-on");
        });
      },
      { threshold: 0.6 }
    );
    document.querySelectorAll<HTMLElement>(".odo").forEach((el) => counted.observe(el));
    stops.push(() => counted.disconnect());

    /* ---- Mouse only: cursor label and leaning buttons ---- */
    const dot = cur.current;
    let cx = 0;
    let cy = 0;
    let tx = 0;
    let ty = 0;
    let follow = 0;
    let shown = false;
    let lean: HTMLElement | null = null;
    const step = () => {
      cx += (tx - cx) * 0.22;
      cy += (ty - cy) * 0.22;
      if (dot) dot.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
      follow = shown || Math.abs(tx - cx) > 0.3 || Math.abs(ty - cy) > 0.3 ? requestAnimationFrame(step) : 0;
    };
    const unlean = () => {
      if (!lean) return;
      lean.style.setProperty("--mx", "0px");
      lean.style.setProperty("--my", "0px");
      lean = null;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || calm) return;
      const t = e.target as Element | null;
      tx = e.clientX;
      ty = e.clientY;
      const over = Boolean(t?.closest(".card .browser, .card .stagebox, .case-media a, .stage a"));
      if (over && !shown) {
        // Start under the pointer, so the label does not fly in from a corner.
        cx = tx;
        cy = ty;
      }
      if (over !== shown) {
        shown = over;
        dot?.classList.toggle("cur-on", over);
      }
      if (!follow) follow = requestAnimationFrame(step);

      const btn = t?.closest<HTMLElement>(".btn-ink") ?? null;
      if (btn !== lean) unlean();
      if (btn) {
        lean = btn;
        const r = btn.getBoundingClientRect();
        btn.style.setProperty("--mx", `${((e.clientX - r.left) / r.width - 0.5) * 12}px`);
        btn.style.setProperty("--my", `${((e.clientY - r.top) / r.height - 0.5) * 8}px`);
      }
    };
    const onLeave = () => {
      shown = false;
      dot?.classList.remove("cur-on");
      unlean();
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);
    stops.push(() => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
      if (follow) cancelAnimationFrame(follow);
    });

    /* ---- Live-signal field behind the hero ----
       A grid of dots. Signals spread across it as rings of green, on their own
       every couple of seconds and from the pointer as it moves. */
    const canvas = document.querySelector<HTMLCanvasElement>(".hero-field");
    const hero = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (canvas && hero && ctx) {
      const GAP = 28;
      const SPEED = 240; // px per second
      const LIFE = 2.6; // seconds
      type Pulse = { x: number; y: number; t0: number; gain: number };
      let pulses: Pulse[] = [];
      let w = 0;
      let h = 0;
      let dpr = 1;
      let xs: number[] = [];
      let ys: number[] = [];
      let base: HTMLCanvasElement | null = null;
      let raf = 0;
      let visible = false;
      let nextAuto = 0;
      let mx = -9999;
      let my = -9999;
      let lastMovePulse = 0;

      const build = () => {
        const r = hero.getBoundingClientRect();
        w = Math.round(r.width);
        h = Math.round(r.height);
        dpr = Math.min(2, window.devicePixelRatio || 1);
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        xs = [];
        ys = [];
        for (let x = GAP / 2; x < w; x += GAP) xs.push(x);
        for (let y = GAP / 2; y < h; y += GAP) ys.push(y);
        base = document.createElement("canvas");
        base.width = canvas.width;
        base.height = canvas.height;
        const b = base.getContext("2d");
        if (!b) return;
        b.scale(dpr, dpr);
        b.fillStyle = "rgba(15, 31, 24, 0.2)";
        b.beginPath();
        xs.forEach((x) =>
          ys.forEach((y) => {
            b.moveTo(x + 1, y);
            b.arc(x, y, 1.1, 0, Math.PI * 2);
          })
        );
        b.fill();
      };

      const draw = (now: number) => {
        raf = 0;
        if (!visible || !base) return;
        const t = now / 1000;
        if (t > nextAuto) {
          nextAuto = t + (touch ? 1.3 + Math.random() * 0.7 : 2.2 + Math.random() * 1.2);
          pulses.push({
            x: xs[Math.floor(Math.random() * xs.length)] ?? 0,
            y: ys[Math.floor(Math.random() * ys.length)] ?? 0,
            t0: t,
            gain: 1,
          });
        }
        pulses = pulses.filter((p) => t - p.t0 < LIFE);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(base, 0, 0);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = "#15803d";
        for (let i = 0; i < xs.length; i += 1) {
          const x = xs[i];
          for (let j = 0; j < ys.length; j += 1) {
            const y = ys[j];
            let v = 0;
            for (let k = 0; k < pulses.length; k += 1) {
              const p = pulses[k];
              const age = t - p.t0;
              const d = Math.hypot(x - p.x, y - p.y) - age * SPEED;
              if (d > -70 && d < 34) {
                // Sharp leading edge, soft tail behind it.
                const edge = d > 0 ? 1 - d / 34 : 1 + d / 70;
                v += edge * (1 - age / LIFE) * p.gain;
              }
            }
            const md = Math.hypot(x - mx, y - my);
            if (md < 130) v += (1 - md / 130) * 0.7;
            if (v > 0.04) {
              const a = Math.min(1, v);
              ctx.globalAlpha = a;
              ctx.beginPath();
              ctx.arc(x, y, 1.1 + a * 2.6, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
        ctx.globalAlpha = 1;
        raf = requestAnimationFrame(draw);
      };
      const wake = () => {
        if (visible && !raf && !document.hidden) raf = requestAnimationFrame(draw);
      };

      const seen = new IntersectionObserver((entries) => {
        visible = entries.some((e) => e.isIntersecting);
        wake();
      });
      seen.observe(hero);
      const onHeroMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const r = hero.getBoundingClientRect();
        mx = e.clientX - r.left;
        my = e.clientY - r.top;
        const t = performance.now() / 1000;
        if (t - lastMovePulse > 0.55) {
          lastMovePulse = t;
          pulses.push({ x: mx, y: my, t0: t, gain: 0.55 });
        }
      };
      const onHeroLeave = () => {
        mx = -9999;
        my = -9999;
      };
      // A tap sends a signal out from the finger.
      const onHeroDown = (e: PointerEvent) => {
        const r = hero.getBoundingClientRect();
        pulses.push({ x: e.clientX - r.left, y: e.clientY - r.top, t0: performance.now() / 1000, gain: 1 });
      };
      // On phones, scrolling sends signals out from the edge the page moves toward.
      let lastScrollPulse = 0;
      let lastScrollY = window.scrollY;
      const onFieldScroll = () => {
        const y = window.scrollY;
        const t = performance.now() / 1000;
        if (visible && t - lastScrollPulse > 0.35 && Math.abs(y - lastScrollY) > 24) {
          lastScrollPulse = t;
          const r = hero.getBoundingClientRect();
          const inView = Math.min(Math.max(window.innerHeight * 0.55 - r.top, 0), h);
          pulses.push({ x: Math.random() * w, y: inView, t0: t, gain: 0.9 });
          wake();
        }
        lastScrollY = y;
      };
      if (touch) window.addEventListener("scroll", onFieldScroll, { passive: true });
      stops.push(() => window.removeEventListener("scroll", onFieldScroll));
      let resizeQueued = 0;
      const onResize = () => {
        cancelAnimationFrame(resizeQueued);
        resizeQueued = requestAnimationFrame(() => {
          build();
          wake();
        });
      };
      const sized = new ResizeObserver(onResize);
      sized.observe(hero);
      build();
      hero.addEventListener("pointermove", onHeroMove, { passive: true });
      hero.addEventListener("pointerleave", onHeroLeave);
      hero.addEventListener("pointerdown", onHeroDown, { passive: true });
      document.addEventListener("visibilitychange", wake);
      canvas.classList.add("hero-field-on");
      stops.push(() => {
        seen.disconnect();
        sized.disconnect();
        hero.removeEventListener("pointermove", onHeroMove);
        hero.removeEventListener("pointerleave", onHeroLeave);
        hero.removeEventListener("pointerdown", onHeroDown);
        document.removeEventListener("visibilitychange", wake);
        if (raf) cancelAnimationFrame(raf);
        cancelAnimationFrame(resizeQueued);
      });
    }

    return () => stops.forEach((s) => s());
  }, []);

  return (
    <div ref={cur} className="cur" aria-hidden="true">
      <span>Open</span>
    </div>
  );
}
