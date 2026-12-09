import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import logo from "/logo.webp";

const introCount = 28;
const goldenAngle = Math.PI * (3 - Math.sqrt(5));
const step = 22 * Math.PI / 180;

function wrap(value, period) {
  return ((value + period / 2) % period + period) % period - period / 2;
}

// The existing loader reads these positions. Keep its tile geometry and markup
// until its curtain has finished, then mount the new landing interaction.
function IntroTiles({ stageRef, entries, opening }) {
  const tiles = useMemo(() => Array.from({ length: introCount }, (_, index) => {
    const y = 1 - 2 * (index + 0.5) / introCount;
    const horizontal = Math.sqrt(1 - y * y);
    return {
      entry: entries[(index * 5) % entries.length],
      point: [horizontal * Math.sin(index * goldenAngle), y, horizontal * Math.cos(index * goldenAngle)],
    };
  }), [entries]);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const elements = [...stage.querySelectorAll(".legacy-tile")];
    const resize = () => {
      const bounds = stage.getBoundingClientRect();
      const radius = Math.min(bounds.width, bounds.height) * 0.48;
      stage.style.setProperty("--radius", `${radius}px`);
      stage.style.setProperty("--plane-size", `${radius * 0.62}px`);
      stage.style.setProperty("--intro-plane-size", `${radius * 0.67}px`);
      stage.style.setProperty("--perspective", `${radius * 8}px`);
      stage.style.setProperty("--opening-x", `${(document.documentElement.clientWidth - bounds.width) / 2 - bounds.left}px`);
      stage.style.setProperty("--opening-y", `${(window.innerHeight - bounds.height) / 2 - bounds.top}px`);

      elements.forEach((element, index) => {
        const [x, y, z] = tiles[index].point;
        const longitude = Math.atan2(x, z) * 180 / Math.PI;
        const latitude = -Math.asin(y) * 180 / Math.PI;
        element.style.setProperty("--wall-x", `${x * radius}px`);
        element.style.setProperty("--wall-y", `${y * radius}px`);
        element.style.setProperty("--wall-depth", `${z * radius}px`);
        element.style.setProperty("--wall-angle", `${longitude}deg`);
        element.style.setProperty("--wall-tilt", `${latitude}deg`);
      });
    };

    const observer = new ResizeObserver(resize);
    observer.observe(stage);
    resize();
    return () => observer.disconnect();
  }, [stageRef, tiles]);

  return (
    <div className="legacy-carousel">
      <div className="legacy-carousel-stage" ref={stageRef} data-intro={opening}>
        <div className="legacy-carousel-shell">
          {tiles.map(({ entry }, index) => (
            <div key={index} className="legacy-tile" aria-hidden="true">
              <img src={entry.thumb} alt="" draggable="false" loading={index < 10 ? "eager" : "lazy"} decoding="async" />
            </div>
          ))}
        </div>
        <div className="legacy-opening-mark" aria-hidden="true">
          <span className="legacy-opening-counter">001</span><img src={logo} width="28" height="24" alt="" /><span>Legacy</span>
        </div>
      </div>
    </div>
  );
}

function CurvedCarousel({ entries, selected, onOpen }) {
  const stageRef = useRef(null);
  const cardsRef = useRef([]);
  const wakeRef = useRef(null);
  const suppressClickRef = useRef(false);
  const motionRef = useRef({
    scroll: 0, target: 0, velocity: 0, drag: null, hovered: false,
    selected: false, reduced: false, visible: true, idleUntil: 0, cardWidth: 260,
  });

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const cards = cardsRef.current;
    const motion = motionRef.current;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frameId;
    let lastTime;
    let centered = -1;
    let cardWidth = 260;
    let radius = 770;

    function wake() {
      if (motion.visible && frameId === undefined) frameId = requestAnimationFrame(frame);
    }
    wakeRef.current = wake;

    function render() {
      let nearest = 0;
      let nearestDistance = Infinity;
      cards.forEach((card, index) => {
        const distance = wrap(index - motion.scroll, entries.length);
        const angle = distance * step;
        const x = radius * Math.sin(angle);
        const z = radius * Math.cos(angle) - radius;
        const y = 8 * distance * distance;
        const scale = Math.max(0.6, 1 - 0.06 * Math.abs(distance));
        const opacity = Math.max(0, 1 - 0.2 * Math.abs(distance));
        card.style.transform = `translate3d(calc(-50% + ${x}px), calc(-50% + ${y}px), ${z}px) rotateY(${angle}rad) rotateZ(${distance * 1.5}deg) scale(${scale})`;
        card.style.opacity = opacity;
        card.style.zIndex = Math.round(1000 - Math.abs(distance) * 10);
        card.style.pointerEvents = Math.abs(distance) < 2.8 ? "auto" : "none";
        if (Math.abs(distance) < nearestDistance) {
          nearestDistance = Math.abs(distance);
          nearest = index;
        }
      });
      if (centered !== nearest) {
        cards[centered]?.classList.remove("is-center");
        cards[nearest]?.classList.add("is-center");
        centered = nearest;
      }
    }

    function frame(now) {
      frameId = undefined;
      if (!motion.visible) return;
      const dt = Math.min(2.4, Math.max(0.5, (now - (lastTime ?? now)) / 16.67));
      lastTime = now;
      if (!motion.drag && !motion.selected) {
        if (Math.abs(motion.velocity) > 0.002) {
          motion.target += motion.velocity * dt;
          motion.velocity *= Math.pow(0.88, dt);
        } else if (motion.velocity !== 0) {
          motion.velocity = 0;
          motion.target = Math.round(motion.target);
          motion.idleUntil = now + 2600;
        } else if (!motion.reduced && !motion.hovered && now > motion.idleUntil) {
          motion.target += 0.0035 * dt;
        }
      }
      const smoothing = motion.reduced ? 1 : 1 - Math.pow(0.92, dt);
      motion.scroll += (motion.target - motion.scroll) * smoothing;
      render();
      if (!motion.reduced && !motion.selected && (!motion.hovered || motion.drag || motion.velocity ||
        Math.abs(motion.target - motion.scroll) > 0.001)) wake();
    }

    function resize() {
      cardWidth = cards[0].offsetWidth;
      motion.cardWidth = cardWidth;
      radius = cardWidth / (0.9 * Math.sin(step));
      render();
      wake();
    }
    const observer = new ResizeObserver(resize);
    const visibility = new IntersectionObserver(([entry]) => {
      motion.visible = entry.isIntersecting;
      lastTime = undefined;
      if (motion.visible) wake();
    });
    const onPreference = () => { motion.reduced = preference.matches; wake(); };
    const onWheel = (event) => {
      event.preventDefault();
      motion.target += (event.deltaX + event.deltaY) / 320;
      motion.velocity = 0;
      motion.idleUntil = performance.now() + 2500;
      wake();
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    observer.observe(stage);
    visibility.observe(stage);
    preference.addEventListener("change", onPreference);
    onPreference();
    resize();
    return () => {
      stage.removeEventListener("wheel", onWheel);
      observer.disconnect();
      visibility.disconnect();
      preference.removeEventListener("change", onPreference);
      cancelAnimationFrame(frameId);
      wakeRef.current = null;
    };
  }, [entries]);

  useEffect(() => {
    const motion = motionRef.current;
    motion.selected = Boolean(selected);
    if (selected) motion.velocity = 0;
    wakeRef.current?.();
  }, [selected]);

  function startDrag(event) {
    if (!event.isPrimary || event.button !== 0) return;
    const motion = motionRef.current;
    motion.velocity = 0;
    motion.drag = { id: event.pointerId, x: event.clientX, startX: event.clientX, moved: false };
    suppressClickRef.current = false;
  }

  function movePointer(event) {
    const motion = motionRef.current;
    const drag = motion.drag;
    if (!drag || drag.id !== event.pointerId) return;
    if (!drag.moved && Math.abs(event.clientX - drag.startX) > 6) {
      drag.moved = true;
      suppressClickRef.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (!drag.moved) return;
    const distance = -(event.clientX - drag.x) / (motion.cardWidth * 0.9);
    motion.target += distance;
    motion.velocity = distance * 0.35;
    drag.x = event.clientX;
    wakeRef.current?.();
  }

  function finishDrag(event) {
    const motion = motionRef.current;
    const drag = motion.drag;
    if (drag?.id !== event.pointerId) return;
    motion.drag = null;
    motion.idleUntil = performance.now() + 2500;
    if (suppressClickRef.current) window.setTimeout(() => { suppressClickRef.current = false; }, 0);
    wakeRef.current?.();
  }

  function selectCard(index, entry) {
    if (suppressClickRef.current) return;
    const motion = motionRef.current;
    const distance = wrap(index - motion.scroll, entries.length);
    if (Math.abs(distance) < 0.45) onOpen(entry);
    else {
      motion.velocity = 0;
      motion.target = Math.round(motion.scroll + distance);
      motion.idleUntil = performance.now() + 3000;
      wakeRef.current?.();
    }
  }

  function onKeys(event) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const motion = motionRef.current;
    motion.velocity = 0;
    motion.target = Math.round(motion.target) + (event.key === "ArrowRight" ? 1 : -1);
    motion.idleUntil = performance.now() + 2500;
    wakeRef.current?.();
  }

  return (
    <div className="legacy-arc">
      <div className="legacy-arc-stage" ref={stageRef} role="group"
        aria-label="Curved Legacy carousel. Drag or use arrow keys to explore." tabIndex={0}
        onKeyDown={onKeys} onPointerDown={startDrag} onPointerMove={movePointer}
        onPointerUp={finishDrag} onPointerCancel={finishDrag} onLostPointerCapture={finishDrag}
        onPointerEnter={() => { motionRef.current.hovered = true; }}
        onPointerLeave={() => { motionRef.current.hovered = false; wakeRef.current?.(); }}>
        {entries.map((entry, index) => (
          <button className="legacy-arc-card" key={entry.entryId} type="button"
            ref={(node) => { cardsRef.current[index] = node; }}
            data-index={index}
            aria-label={`${entry.title}, ${entry.year}. View card`}
            onClick={() => selectCard(index, entry)}>
            <img src={entry.thumb} alt="" draggable="false" loading={index < 4 || index > entries.length - 3 ? "eager" : "lazy"} decoding="async" />
            <span className="legacy-arc-caption">{entry.title}<small>{entry.year}</small></span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function LegacyCarousel({ stageRef, entries, opening, selected, onOpen }) {
  return opening
    ? <IntroTiles stageRef={stageRef} entries={entries} opening={opening} />
    : <CurvedCarousel entries={entries} selected={selected} onOpen={onOpen} />;
}
