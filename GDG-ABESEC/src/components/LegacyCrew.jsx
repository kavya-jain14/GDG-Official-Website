import { useLayoutEffect, useRef, useState } from "react";
import { people } from "../data/legacy";
import { LegacyAvatar } from "./LegacyCard";

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const batches = [
  ...new Set(people.map((person) => person.batch).filter(Boolean)),
];

export default function LegacyCrew({ onOpen, spotlight }) {
  const [batch, setBatch] = useState("All");
  const grid = useRef(null);
  const controls = useRef(null);
  const cursor = useRef(null);
  const filtered = people.filter(
    (person) => batch === "All" || person.batch === batch,
  );
  const ids = filtered.map((person) => person.id).join(",");

  useLayoutEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const nodes = [...grid.current.querySelectorAll(".archive-badge-swing")];
    const states = nodes.map((node, index) => ({
      node,
      id: node.dataset.person,
      angle: media.matches ? 0 : index % 2 ? -0.2 : 0.2,
      velocity: 0,
      drop: media.matches ? 0 : -90,
      start: performance.now() + index * 75,
      x: 0,
      y: 0,
      width: 0,
      row: 0,
      cooldown: 0,
    }));
    let frame;
    let lastTime;
    let visible = true;
    let drag = null;
    let suppressClick = false;
    const measure = () =>
      states.forEach((state) => {
        const rect = state.node.parentElement.getBoundingClientRect();
        state.x = rect.left + rect.width / 2;
        state.y = rect.top + 12;
        state.width = rect.width;
        state.row = Math.round(rect.top);
      });
    const wake = () => {
      if (visible && frame === undefined) frame = requestAnimationFrame(tick);
    };
    function tick(now) {
      frame = undefined;
      if (!visible) return;
      const dt = Math.min(2, (now - (lastTime ?? now - 16.67)) / 16.67);
      lastTime = now;
      let moving = false;
      for (const state of states) {
        if (now < state.start) {
          moving = true;
          continue;
        }
        if (drag?.state !== state) {
          state.velocity =
            (state.velocity - 0.008 * Math.sin(state.angle) * dt) *
            Math.pow(0.96, dt);
          state.angle = clamp(state.angle + state.velocity * dt, -1.1, 1.1);
        }
        state.drop *= Math.pow(0.84, dt);
        if (media.matches) {
          state.velocity = 0;
          if (!drag) state.angle = 0;
          state.drop = 0;
        }
        if (Math.abs(state.angle) + Math.abs(state.velocity) < 0.001) {
          state.angle = 0;
          state.velocity = 0;
        }
        state.node.style.transform = `translateY(${state.drop.toFixed(2)}px) rotate(${state.angle.toFixed(4)}rad)`;
        state.node.style.opacity = String(clamp(1 + state.drop / 90, 0, 1));
        moving ||= Math.abs(state.angle) + Math.abs(state.drop) > 0.001;
      }
      if (!media.matches)
        states.forEach((state, index) => {
          const next = states[index + 1];
          if (!next || state.row !== next.row || now < state.cooldown) return;
          const separation =
            next.x -
            state.x -
            Math.sin(next.angle) * 200 +
            Math.sin(state.angle) * 200;
          if (
            separation < state.width * 0.78 &&
            state.velocity < next.velocity
          ) {
            const impulse = (state.velocity - next.velocity) * 0.28;
            next.velocity += impulse;
            state.velocity -= impulse;
            state.cooldown = next.cooldown = now + 180;
          }
        });
      if (moving || drag) wake();
    }
    const find = (event) =>
      states.find(
        (state) => state.node === event.target.closest(".archive-badge-swing"),
      );
    const down = (event) => {
      const state = find(event);
      if (!state || !event.isPrimary || event.button !== 0) return;
      measure();
      suppressClick = false;
      drag = {
        state,
        x: event.clientX,
        y: event.clientY,
        last: performance.now(),
        moved: false,
        pointer: event.pointerId,
      };
      state.velocity = 0;
      state.node.setPointerCapture(event.pointerId);
      wake();
    };
    const move = (event) => {
      if (cursor.current && event.pointerType !== "touch") {
        cursor.current.style.transform = `translate3d(${event.clientX + 12}px, ${event.clientY + 12}px, 0)`;
        cursor.current.style.opacity = find(event) ? "1" : "0";
      }
      if (!drag || drag.pointer !== event.pointerId) return;
      drag.moved ||=
        Math.hypot(event.clientX - drag.x, event.clientY - drag.y) >= 6;
      if (!drag.moved) return;
      const now = performance.now();
      const angle = clamp(
        -Math.atan2(
          event.clientX - drag.state.x,
          Math.max(35, event.clientY - drag.state.y),
        ),
        -1.05,
        1.05,
      );
      drag.state.velocity = clamp(
        (angle - drag.state.angle) / Math.max(1, (now - drag.last) / 16.67),
        -0.12,
        0.12,
      );
      drag.state.angle = angle;
      drag.last = now;
      wake();
    };
    const up = (event) => {
      if (!drag || drag.pointer !== event.pointerId) return;
      suppressClick = drag.moved || event.type === "pointercancel";
      if (performance.now() - drag.last > 100) drag.state.velocity = 0;
      drag = null;
      wake();
    };
    const click = (event) => {
      const state = find(event);
      if (state && (!suppressClick || event.detail === 0))
        onOpen(people.find((person) => person.id === state.id));
      suppressClick = false;
    };
    controls.current = (id) => {
      const state = states.find((item) => item.id === id);
      if (!state) return;
      state.node.focus({ preventScroll: true });
      if (!media.matches) {
        state.angle = -0.42;
        state.velocity = 0.045;
      }
      wake();
    };
    const resize = new ResizeObserver(measure);
    resize.observe(grid.current);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      lastTime = undefined;
      if (visible) wake();
    });
    visibility.observe(grid.current);
    const el = grid.current;
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("click", click);
    window.addEventListener("scroll", measure, { passive: true });
    media.addEventListener("change", wake);
    measure();
    wake();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      visibility.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("click", click);
      window.removeEventListener("scroll", measure);
      media.removeEventListener("change", wake);
      controls.current = null;
    };
  }, [batch, ids, onOpen]);

  useLayoutEffect(() => {
    if (!spotlight) return;
    if (
      batch !== "All" &&
      !filtered.some((person) => person.id === spotlight.id)
    )
      setBatch("All");
    else controls.current?.(spotlight.id);
  }, [spotlight, batch, ids]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section
      id="legacy-crew"
      className="archive-crew"
      aria-labelledby="crew-heading"
    >
      <div className="archive-crew-heading">
        <div>
          <span className="archive-label">(03) The people behind it</span>
          <h2 id="crew-heading">Meet the crew.</h2>
        </div>
        <p className="archive-note">
          grab a badge &amp;
          <br />
          give it a swing <span aria-hidden="true">↓</span>
        </p>
      </div>
      <div className="archive-filters" aria-label="Filter by batch">
        {["All", ...batches].map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={batch === value}
            onClick={() => setBatch(value)}
          >
            {value === "All" ? "All batches" : value}
          </button>
        ))}
      </div>
      <div
        className="archive-badge-grid"
        ref={grid}
        onPointerLeave={() => {
          if (cursor.current) cursor.current.style.opacity = "0";
        }}
      >
        {filtered.map((person) => {
          const index = people.indexOf(person);
          return (
            <div className="archive-badge-slot" key={person.id}>
              <span className="archive-rail-pin" aria-hidden="true" />
              <button
                className={`archive-badge-swing archive-color-${index % 4}`}
                data-person={person.id}
                type="button"
                aria-label={`Open ${person.name}'s profile`}
              >
                <span className="archive-lanyard" aria-hidden="true">
                  GDG ABESEC · GDG ABESEC
                </span>
                <span className="archive-metal-clip" aria-hidden="true" />
                <span className="archive-badge-body">
                  <span className="archive-badge-band">
                    <b>GDG • LEGACY</b>
                    {person.batch && <span>{person.batch}</span>}
                  </span>
                  <LegacyAvatar
                    person={person}
                    className="archive-badge-photo"
                  />
                  <strong className="archive-badge-name">{person.name}</strong>
                  {person.role && (
                    <span className="archive-badge-role">{person.role}</span>
                  )}
                  <span className="archive-badge-id">
                    <span className="archive-barcode" aria-hidden="true">
                      {Array.from({ length: 26 }, (_, i) => (
                        <i
                          key={i}
                          style={{
                            width: `${1 + ((i * 7 + index * 3) % 3)}px`,
                          }}
                        />
                      ))}
                    </span>
                    <span>ID {String(index + 1).padStart(4, "0")}</span>
                  </span>
                </span>
              </button>
            </div>
          );
        })}
      </div>
      <div ref={cursor} className="archive-swing-cursor" aria-hidden="true">
        Swing
      </div>
    </section>
  );
}
