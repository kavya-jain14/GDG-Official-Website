import { useEffect, useMemo, useRef, useState } from "react";

const slots = 8;
const copies = [-1, 0, 1];

function wrap(value, period) {
  return ((value + period / 2) % period + period) % period - period / 2;
}

export default function LegacyWallGallery({ entries, onOpen, selected }) {
  const stageRef = useRef(null);
  const trackRef = useRef(null);
  const wakeRef = useRef(null);
  const motionRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0, vx: 0, vy: 0, drag: null, width: 1400, height: 950, reduced: false, selected: false });
  const suppressClickRef = useRef(false);
  const [hovered, setHovered] = useState(null);
  const media = useMemo(() => entries.flatMap((entry) => [
    {
      entry,
      image: entry.type === "projects" ? `/legacy-thumbs/${entry.image.split("/").pop()}` : entry.image,
      caption: entry.title,
    },
    ...(entry.portrait && entry.portrait !== entry.image ? [{
      entry,
      image: entry.portrait,
      caption: `${entry.title} — Team`,
    }] : []),
  ]), [entries]);
  const cards = useMemo(() => Array.from({ length: slots }, (_, index) => media[index % media.length]), [media]);

  useEffect(() => {
    const stage = stageRef.current;
    const track = trackRef.current;
    const motion = motionRef.current;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frameId;
    let lastTime;
    let visible = true;

    function wake() {
      if (visible && frameId === undefined) frameId = requestAnimationFrame(frame);
    }
    wakeRef.current = wake;

    function frame(now) {
      frameId = undefined;
      if (!visible) return;
      const elapsed = Math.min(40, now - (lastTime ?? now));
      lastTime = now;
      if (!motion.drag && !motion.selected && !motion.reduced) {
        motion.targetX += motion.vx * elapsed / 16.67;
        motion.targetY += motion.vy * elapsed / 16.67;
        const friction = Math.pow(0.86, elapsed / 16.67);
        motion.vx *= friction;
        motion.vy *= friction;
      }
      const step = motion.reduced ? 1 : 1 - Math.pow(0.78, elapsed / 16.67);
      motion.x += (motion.targetX - motion.x) * step;
      motion.y += (motion.targetY - motion.y) * step;
      const x = wrap(motion.x, motion.width);
      const y = wrap(motion.y, motion.height);
      motion.targetX += x - motion.x;
      motion.targetY += y - motion.y;
      motion.x = x;
      motion.y = y;
      track.style.transform = `translate3d(calc(-50% + ${x}px), calc(-50% + ${y}px), 0)`;
      if (Math.abs(motion.vx) + Math.abs(motion.vy) > 0.02 ||
        Math.abs(motion.targetX - x) + Math.abs(motion.targetY - y) > 0.3) wake();
    }

    function resize() {
      const bounds = stage.getBoundingClientRect();
      motion.width = Math.max(900, bounds.width * 1.12);
      motion.height = Math.max(900, bounds.height * 1.35);
      stage.style.setProperty("--base-width", `${motion.width}px`);
      stage.style.setProperty("--base-height", `${motion.height}px`);
      wake();
    }

    const resizeObserver = new ResizeObserver(resize);
    const panOnWheel = (event) => {
      motion.targetX -= event.deltaX;
      motion.targetY -= event.deltaY;
      wake();
      // Let vertical page scrolling continue so the footer remains reachable.
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) event.preventDefault();
    };
    stage.addEventListener("wheel", panOnWheel, { passive: false });
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      lastTime = undefined;
      if (visible) wake();
    });
    const updatePreference = () => { motion.reduced = preference.matches; wake(); };
    resizeObserver.observe(stage);
    visibilityObserver.observe(stage);
    preference.addEventListener("change", updatePreference);
    updatePreference();
    resize();
    return () => {
      resizeObserver.disconnect();
      stage.removeEventListener("wheel", panOnWheel);
      visibilityObserver.disconnect();
      preference.removeEventListener("change", updatePreference);
      cancelAnimationFrame(frameId);
      wakeRef.current = null;
    };
  }, [cards]);

  useEffect(() => {
    const motion = motionRef.current;
    motion.selected = Boolean(selected);
    if (selected) {
      motion.vx = 0;
      motion.vy = 0;
    }
    wakeRef.current?.();
  }, [selected]);

  function startDrag(event) {
    if (!event.isPrimary || event.button !== 0) return;
    const motion = motionRef.current;
    suppressClickRef.current = false;
    motion.vx = 0;
    motion.vy = 0;
    motion.drag = { id: event.pointerId, x: event.clientX, y: event.clientY, startX: event.clientX, startY: event.clientY, moved: false };
  }

  function movePointer(event) {
    const stage = event.currentTarget;
    const bounds = stage.getBoundingClientRect();
    stage.style.setProperty("--cursor-x", `${event.clientX - bounds.left}px`);
    stage.style.setProperty("--cursor-y", `${event.clientY - bounds.top}px`);
    const motion = motionRef.current;
    const drag = motion.drag;
    if (!drag || drag.id !== event.pointerId) return;
    if (!drag.moved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 6) {
      drag.moved = true;
      suppressClickRef.current = true;
      stage.setPointerCapture(event.pointerId);
      stage.dataset.dragging = "true";
    }
    if (!drag.moved) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    motion.targetX += dx;
    motion.targetY += dy;
    motion.vx = dx * 0.42;
    motion.vy = dy * 0.42;
    drag.x = event.clientX;
    drag.y = event.clientY;
    wakeRef.current?.();
  }

  function finishDrag(event) {
    const motion = motionRef.current;
    if (motion.drag?.id !== event.pointerId) return;
    motion.drag = null;
    delete event.currentTarget.dataset.dragging;
    if (suppressClickRef.current) window.setTimeout(() => { suppressClickRef.current = false; }, 0);
    wakeRef.current?.();
  }

  function moveWithKeys(event) {
    const moves = { ArrowLeft: [-180, 0], ArrowRight: [180, 0], ArrowUp: [0, -150], ArrowDown: [0, 150], Home: [0, 0] };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    const motion = motionRef.current;
    motion.targetX = event.key === "Home" ? 0 : motion.targetX + move[0];
    motion.targetY = event.key === "Home" ? 0 : motion.targetY + move[1];
    motion.vx = 0;
    motion.vy = 0;
    wakeRef.current?.();
  }

  function findCard(target) {
    const card = target instanceof Element ? target.closest("[data-card]") : null;
    return card ? cards[Number(card.dataset.card)]?.entry : null;
  }

  return (
    <div className="legacy-wall-gallery">
      <div className="legacy-wall-stage" ref={stageRef} role="group" aria-label="Infinite Legacy gallery"
        tabIndex={0} onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            const entry = findCard(event.target);
            if (entry) { event.preventDefault(); onOpen(entry); }
          } else moveWithKeys(event);
        }} onPointerDown={startDrag} onPointerMove={movePointer}
        onPointerUp={finishDrag} onPointerCancel={finishDrag} onLostPointerCapture={finishDrag}
        onFocusCapture={(event) => setHovered(findCard(event.target))}
        onBlurCapture={(event) => setHovered(findCard(event.relatedTarget))}
        onPointerOver={(event) => {
          const entry = findCard(event.target);
          setHovered(entry);
        }}
        onPointerOut={(event) => {
          const entry = findCard(event.relatedTarget);
          setHovered(entry);
        }}
        onClick={(event) => {
          const entry = findCard(event.target);
          if (entry && !suppressClickRef.current) onOpen(entry);
        }}>
        <div className="legacy-infinite-track" ref={trackRef}>
          {copies.flatMap((row) => copies.map((column) => (
            <div className="legacy-gallery-repeat" key={`${row}-${column}`}
              style={{ "--row": row, "--column": column }}>
              {cards.map(({ entry, image, caption }, index) => (
                <div className={`legacy-gallery-card legacy-gallery-card-${index + 1}`} key={index}
                  role="button" tabIndex={0} data-card={index}
                  aria-label={`${caption}, ${entry.type === "projects" ? "Project" : "Achievement"}. Open lightbox`}
                >
                  <img src={image} alt="" draggable="false" loading="lazy" decoding="async" />
                  <span className="legacy-gallery-card-caption">{caption}<small>{entry.type === "projects" ? "Project" : "Achievement"}</small></span>
                </div>
              ))}
            </div>
          )))}
        </div>
        <span className="legacy-gallery-cursor" aria-hidden="true">{hovered ? "View" : ""}</span>
      </div>
      <div className="legacy-gallery-bar">
        <p className="legacy-gallery-hint">Drag or scroll · Arrow keys · Home</p>
        <button className="legacy-back-to-top" type="button"
          onClick={() => document.querySelector(".legacy-hero-frame")?.scrollIntoView({ behavior: "smooth" })}>
          Back to top ↑
        </button>
      </div>
    </div>
  );
}
