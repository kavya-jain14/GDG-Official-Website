import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import logo from "/logo.webp";

const step = 22 * Math.PI / 180;
const layers = [-1, 0, 1];

function wrap(value, period) {
  return ((value + period / 2) % period + period) % period - period / 2;
}

function cardHeight() {
  const phone = window.matchMedia("(max-width: 720px)").matches;
  return phone
    ? Math.max(108, Math.min(150, window.innerHeight * 0.16))
    : Math.max(150, Math.min(235, window.innerHeight * 0.23));
}

function makeCards(entries) {
  return layers.flatMap((layer) => entries.map((_, position) => {
    const index = layer === -1 ? (position * 3 + 1) % entries.length
      : layer === 1 ? (position * 5 + 2) % entries.length : position;
    const phase = layer === -1 ? 0.5 : layer === 1 ? -0.5 : 0;
    return { entry: entries[index], layer, position, phase };
  }));
}

function cardPosition(position, phase, scroll, count, height, layer) {
  const distance = wrap(position + phase - scroll, count);
  const angle = distance * step;
  const radius = height * 0.8 / (0.9 * Math.sin(step));
  const convergence = Math.max(0.48, Math.cos(angle * 0.85));
  return {
    distance, angle,
    x: radius * Math.sin(angle) * (layer ? 0.75 : 1),
    y: layer * height * 0.93 * convergence + 4 * distance * distance,
    z: radius * (Math.cos(angle) - 1) - Math.abs(layer) * height * 0.12,
    scale: Math.max(0.6, 1 - 0.06 * Math.abs(distance)) * (layer ? 0.88 : 1),
    opacity: Math.max(0, 1 - 0.2 * Math.abs(distance)),
  };
}

function IntroTiles({ stageRef, entries, opening }) {
  const tiles = useMemo(() => makeCards(entries), [entries]);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const elements = [...stage.querySelectorAll(".legacy-tile")];
    const resize = () => {
      const bounds = stage.getBoundingClientRect();
      const radius = Math.min(bounds.width, bounds.height) * 0.48;
      const height = cardHeight();
      const centerX = window.innerWidth * (window.innerWidth <= 900 ? 0.5 : 0.68);
      const localCenterX = bounds.left + bounds.width / 2;
      stage.style.setProperty("--radius", `${radius}px`);
      stage.style.setProperty("--intro-plane-size", `${radius * 0.67}px`);
      stage.style.setProperty("--intro-circle-width", `${radius * 0.67}px`);
      stage.style.setProperty("--intro-target-width", `${height * 0.8}px`);
      stage.style.setProperty("--intro-target-height", `${height}px`);
      stage.style.setProperty("--perspective", `${radius * 8}px`);
      stage.style.setProperty("--opening-x", `${(document.documentElement.clientWidth - bounds.width) / 2 - bounds.left}px`);
      stage.style.setProperty("--opening-y", `${(window.innerHeight - bounds.height) / 2 - bounds.top}px`);

      elements.forEach((element, index) => {
        const { layer, position, phase } = tiles[index];
        const point = cardPosition(position, phase, 0, entries.length, height, layer);
        element.style.setProperty("--wall-x", `${centerX - localCenterX + point.x}px`);
        element.style.setProperty("--wall-y", `${point.y}px`);
        element.style.setProperty("--wall-depth", `${point.z}px`);
        element.style.setProperty("--wall-angle", `${point.angle * 180 / Math.PI}deg`);
        element.style.setProperty("--wall-tilt", `${-layer * 13}deg`);
        element.style.setProperty("--wall-scale", point.scale);
        element.style.setProperty("--wall-opacity", point.opacity);
      });
    };

    const observer = new ResizeObserver(resize);
    observer.observe(stage);
    window.addEventListener("resize", resize);
    resize();
    return () => { observer.disconnect(); window.removeEventListener("resize", resize); };
  }, [stageRef, tiles, entries.length]);

  return (
    <div className="legacy-carousel">
      <div className="legacy-carousel-stage" ref={stageRef} data-intro={opening}>
        <div className="legacy-carousel-shell">
          {tiles.map(({ entry, layer, position }, index) => (
            <div key={`${layer}-${position}`} className="legacy-tile" aria-hidden="true">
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
  const cards = useMemo(() => makeCards(entries), [entries]);
  const wakeRef = useRef(null);
  const suppressClickRef = useRef(false);
  const motionRef = useRef({
    scroll: 0, target: 0, velocity: 0, drag: null, hovered: false,
    selected: false, reduced: false, visible: true, idleUntil: 0, cardWidth: 160,
  });

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const elements = cardsRef.current;
    const motion = motionRef.current;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frameId;
    let lastTime;
    let centered = -1;
    let height = cardHeight();

    function wake() {
      if (motion.visible && frameId === undefined) frameId = requestAnimationFrame(frame);
    }
    wakeRef.current = wake;

    function render() {
      let nearest = 0;
      let nearestDistance = Infinity;
      elements.forEach((element, index) => {
        const { layer, position, phase } = cards[index];
        const point = cardPosition(position, phase, motion.scroll, entries.length, height, layer);
        element.style.transform = `translate3d(calc(-50% + ${point.x}px), calc(-50% + ${point.y}px), ${point.z}px) rotateY(${point.angle}rad) rotateX(${-layer * 13}deg) rotateZ(${point.distance * 1.5}deg) scale(${point.scale})`;
        element.style.opacity = point.opacity;
        element.style.zIndex = Math.round(1000 - Math.abs(point.distance) * 10 - Math.abs(layer) * 2);
        element.style.pointerEvents = Math.abs(point.distance) < 2.8 ? "auto" : "none";
        if (layer === 0 && Math.abs(point.distance) < nearestDistance) {
          nearestDistance = Math.abs(point.distance);
          nearest = index;
        }
      });
      if (centered !== nearest) {
        elements[centered]?.classList.remove("is-center");
        elements[nearest]?.classList.add("is-center");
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
      height = elements[0]?.offsetHeight || cardHeight();
      motion.cardWidth = height * 0.8;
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
  }, [cards, entries.length]);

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

  function selectCard(index, phase, entry) {
    if (suppressClickRef.current) return;
    const motion = motionRef.current;
    const distance = wrap(index + phase - motion.scroll, entries.length);
    if (Math.abs(distance) < 0.45) onOpen(entry);
    else {
      motion.velocity = 0;
      motion.target = motion.scroll + distance;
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
        aria-label="Layered Legacy carousel. Drag or use arrow keys to explore." tabIndex={0}
        onKeyDown={onKeys} onPointerDown={startDrag} onPointerMove={movePointer}
        onPointerUp={finishDrag} onPointerCancel={finishDrag} onLostPointerCapture={finishDrag}
        onPointerEnter={() => { motionRef.current.hovered = true; }}
        onPointerLeave={() => { motionRef.current.hovered = false; wakeRef.current?.(); }}>
        {cards.map(({ entry, layer, position, phase }, index) => (
          <button className="legacy-arc-card" key={`${layer}-${entry.entryId}`} type="button"
            ref={(node) => { cardsRef.current[index] = node; }}
            aria-label={`${entry.title}, ${entry.year}. View card`}
            onClick={() => selectCard(position, phase, entry)}>
            <img src={entry.thumb} alt="" draggable="false" loading={position < 3 ? "eager" : "lazy"} decoding="async" />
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
