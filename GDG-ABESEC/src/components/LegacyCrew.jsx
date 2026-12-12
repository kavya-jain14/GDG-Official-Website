import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { people } from "../data/legacy";
import { LegacyAvatar } from "./LegacyCard";
import LegacyLetters from "./LegacyLetters";

gsap.registerPlugin(CustomEase);
const entranceEase = CustomEase.create("legacy-card-entrance", ".22,1,.36,1");

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const MAX_ANGLE = (25 * Math.PI) / 180;
const AMBIENT_ANGLE = (0.5 * Math.PI) / 180;
const batches = [
  ...new Set(people.map((person) => person.batch).filter(Boolean)),
];

export default function LegacyCrew({ onOpen, spotlight }) {
  const [batch, setBatch] = useState("All");
  const grid = useRef(null);
  const controls = useRef(null);
  const filtered = people.filter(
    (person) => batch === "All" || person.batch === batch,
  );
  const ids = filtered.map((person) => person.id).join(",");

  useLayoutEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const nodes = [...grid.current.querySelectorAll(".archive-badge-swing")];
    const states = nodes.map((node, index) => ({
      node,
      entrance: node.parentElement,
      id: node.dataset.person,
      angle: 0,
      velocity: 0,
      start: media.matches ? 0 : Infinity,
      x: 0,
      y: 0,
      width: 0,
      row: 0,
      cooldown: 0,
      hoverTime: -Infinity,
      phase: index * 1.7,
      length: 200,
    }));
    states.forEach(({ entrance: node }) => { node.style.opacity = media.matches ? "1" : "0"; });
    let frame;
    let lastTime;
    let visible = true;
    let drag = null;
    let suppressClick = false;
    let pointer = { x: 0, time: 0, vx: 0 };
    const measure = () =>
      states.forEach((state) => {
        const rect = state.node.parentElement.parentElement.getBoundingClientRect();
        state.x = rect.left + rect.width / 2;
        state.y = rect.top + 12;
        state.width = state.node.offsetWidth;
        state.length = state.node.offsetHeight / 2;
        state.row = Math.round(rect.top);
      });
    const wake = () => {
      if (visible && !document.hidden && frame === undefined)
        frame = requestAnimationFrame(tick);
    };
    function tick(now) {
      frame = undefined;
      if (!visible) return;
      const dt = Math.min(2, (now - (lastTime ?? now - 16.67)) / 16.67);
      lastTime = now;
      let moving = false;
      for (const state of states) {
        if (now < state.start && !media.matches) continue;
        const entrance = media.matches ? 1 : entranceEase(clamp((now - state.start) / 900, 0, 1));
        if (drag?.state !== state) {
          state.velocity =
            (state.velocity - 0.008 * Math.sin(state.angle) * dt) *
            Math.pow(0.96, dt);
          state.angle = clamp(
            state.angle + state.velocity * dt,
            -MAX_ANGLE,
            MAX_ANGLE,
          );
          if (
            Math.abs(state.angle) === MAX_ANGLE &&
            state.angle * state.velocity > 0
          )
            state.velocity *= -0.2;
        }
        if (media.matches) {
          state.velocity = 0;
          if (!drag) state.angle = 0;
        }
        if (Math.abs(state.angle) + Math.abs(state.velocity) < 0.001) {
          state.angle = 0;
          state.velocity = 0;
        }
        const ambient =
          media.matches || entrance < 1 || drag?.state === state
            ? 0
            : AMBIENT_ANGLE * Math.sin(now / 1400 + state.phase);
        const angle = clamp(state.angle + ambient, -MAX_ANGLE, MAX_ANGLE);
        state.node.style.transform = `rotate(${angle}rad)`;
        state.entrance.style.transform = `translateY(${80 * (1 - entrance)}px) rotate(${-6 * (1 - entrance)}deg)`;
        state.entrance.style.opacity = String(entrance);
        moving ||= Math.abs(state.angle) > 0.001 || entrance < 1;
      }
      if (!media.matches)
        states.forEach((state, index) => {
          const next = states[index + 1];
          if (!next || state.row !== next.row || now < state.cooldown) return;
          const separation =
            next.x -
            state.x -
            Math.sin(next.angle) * next.length +
            Math.sin(state.angle) * state.length;
          if (
            separation < (state.width + next.width) / 2 &&
            state.velocity < next.velocity
          ) {
            const impulse = (state.velocity - next.velocity) * 0.28;
            next.velocity += impulse;
            state.velocity -= impulse;
            state.cooldown = next.cooldown = now + 180;
          }
        });
      if (moving || drag || !media.matches) wake();
    }
    const find = (event) =>
      states.find(
        (state) => state.node === event.target.closest(".archive-badge-swing"),
      );
    const trackPointer = (event) => {
      if (event.pointerType === "touch") return;
      const now = performance.now();
      const elapsed = now - pointer.time;
      pointer = {
        x: event.clientX,
        time: now,
        vx:
          elapsed < 150
            ? (event.clientX - pointer.x) / Math.max(8, elapsed)
            : 0,
      };
    };
    const hoverImpulse = (event) => {
      if (drag || media.matches || event.pointerType === "touch") return;
      const state = find(event);
      const now = performance.now();
      if (!state || now - state.hoverTime < 250) return;
      const impulse = clamp(pointer.vx * 0.025, -0.04, 0.04);
      if (Math.abs(impulse) < 0.0001) return;
      state.velocity += impulse;
      state.hoverTime = now;
      wake();
    };
    const down = (event) => {
      const state = find(event);
      if (!state || !event.isPrimary || event.button !== 0) return;
      window.getSelection()?.removeAllRanges();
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
      hoverImpulse(event);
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
        -MAX_ANGLE,
        MAX_ANGLE,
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
      if (
        !drag.moved &&
        event.type === "pointerup" &&
        event.pointerType === "touch" &&
        !media.matches
      ) {
        drag.state.velocity += 0.025;
      }
      drag = null;
      wake();
    };
    const click = (event) => {
      const state = find(event);
      if (state && (!suppressClick || event.detail === 0))
        onOpen(
          people.find((person) => person.id === state.id),
          state.node.getBoundingClientRect().toJSON(),
        );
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
    const entrances = new IntersectionObserver((entries) => {
      let stagger = 0;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const state = states.find((item) => item.node === entry.target);
        state.start = performance.now() + stagger++ * 100;
        entrances.unobserve(entry.target);
      }
      wake();
    }, { threshold: .15 });
    if (!media.matches) nodes.forEach((node) => entrances.observe(node));
    const resize = new ResizeObserver(measure);
    resize.observe(grid.current);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      lastTime = undefined;
      if (visible) wake();
    });
    visibility.observe(grid.current);
    const el = grid.current;
    const preventSelection = (event) => event.preventDefault();
    el.addEventListener("selectstart", preventSelection);
    el.addEventListener("dragstart", preventSelection);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointerover", hoverImpulse);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("lostpointercapture", up);
    el.addEventListener("click", click);
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("pointermove", trackPointer, {
      capture: true,
      passive: true,
    });
    document.addEventListener("visibilitychange", wake);
    media.addEventListener("change", wake);
    measure();
    wake();
    return () => {
      cancelAnimationFrame(frame);
      entrances.disconnect();
      resize.disconnect();
      visibility.disconnect();
      el.removeEventListener("selectstart", preventSelection);
      el.removeEventListener("dragstart", preventSelection);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointerover", hoverImpulse);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("lostpointercapture", up);
      el.removeEventListener("click", click);
      window.removeEventListener("scroll", measure);
      window.removeEventListener("pointermove", trackPointer, {
        capture: true,
      });
      document.removeEventListener("visibilitychange", wake);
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
          <h2 id="crew-heading" aria-label="Meet the crew.">
            <LegacyLetters text="Meet the crew." />
          </h2>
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
      <div className="archive-badge-grid" ref={grid}>
        {filtered.map((person) => {
          const index = people.indexOf(person);
          return (
            <div className="archive-badge-slot" key={person.id}>
              <span className="archive-rail-pin" aria-hidden="true" />
              <div className="archive-badge-entrance">
              <button
                className={`archive-badge-swing archive-color-${index % 4}`}
                data-person={person.id}
                data-cursor-label="SWING"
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
            </div>
          );
        })}
      </div>
    </section>
  );
}
