import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import logo from "/logo.webp";

const latitudeStep = 20 * Math.PI / 180;
const maxPitch = 65 * Math.PI / 180;
const softPitch = 55 * Math.PI / 180;
const initialExplorePitch = 12 * Math.PI / 180;
const heroYawLimit = 65 * Math.PI / 180;
const twoPi = 2 * Math.PI;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const ease = (value) => 1 - Math.pow(1 - clamp(value, 0, 1), 3);
const easeOutExpo = (value) => value >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(value, 0, 1));
const nearestAngle = (target, current) => ((target - current + Math.PI) % twoPi + twoPi) % twoPi - Math.PI;

function adjustPitch(current, change) {
  const distancePastSoftLimit = clamp((Math.abs(current) - softPitch) / (maxPitch - softPitch), 0, 1);
  const resistance = Math.sign(change) === Math.sign(current) ? 1 - 0.85 * distancePastSoftLimit : 1;
  return clamp(current + change * resistance, -maxPitch, maxPitch);
}

function makeCards(entries) {
  const radiusInWidths = 1.25 / (0.95 * latitudeStep);
  const all = Array.from({ length: 9 }, (_, index) => index - 4).flatMap((row) => {
    const phi = row * latitudeStep;
    const columns = Math.max(Math.abs(row) >= 3 ? 6 : 4,
      Math.floor(twoPi * radiusInWidths * Math.cos(phi) / 1.08));
    return Array.from({ length: columns }, (_, column) => {
      const theta = twoPi * (column + (Math.abs(row) % 2 ? 0.5 : 0)) / columns;
      const imageIndex = ((column * 5 + row * 11) % entries.length + entries.length) % entries.length;
      return { row, column, theta, phi, entry: entries[imageIndex] };
    });
  });
  const poles = [-1, 1].map((sign) => ({
    row: sign * 5, column: 0, theta: 0, phi: sign * Math.PI / 2,
    entry: entries[sign < 0 ? 0 : Math.floor(entries.length / 2)],
    isPole: true,
  }));
  const equator = all.filter(({ row }) => row === 0);
  const orbit = Array.from({ length: 10 }, (_, index) => equator[Math.floor(index * equator.length / 10)]);
  const first = new Set(orbit);
  return [...orbit, ...all.filter((card) => !first.has(card)), ...poles];
}

function cardWidth() {
  return window.innerWidth <= 720 ? window.innerWidth * 0.22 : clamp(window.innerWidth * 0.06, 72, 104);
}

function loaderCardWidth() {
  return window.innerWidth <= 720 ? window.innerWidth * 0.22 : clamp(window.innerWidth * 0.076, 84, 120);
}

export default function LegacyCarousel({
  stageRef, entries, opening, mode, focusedCard, selected, onExplore, onBack, onOpen, onArrive,
}) {
  const cards = useMemo(() => makeCards(entries), [entries]);
  const sceneRef = useRef(null);
  const pivotRef = useRef(null);
  const cardRefs = useRef([]);
  const wakeRef = useRef(null);
  const motionRef = useRef({
    yaw: 0, yawTarget: 0, pitch: 0, pitchTarget: 0,
    yawVelocity: 0, pitchVelocity: 0, drag: null, hovered: false,
    hoverIndex: -1, selected: false, reduced: false, visible: true, inViewport: true,
    idleUntil: 0, mix: 0, morph: 0, morphFrom: 0, morphTo: 0, mixStart: 0,
    pulseIndex: -1, pulseStart: 0,
    arriving: false, arrivalStart: 0, arrival: 1, suppressClick: false,
  });

  useLayoutEffect(() => {
    if (opening === "arriving") {
      motionRef.current.arrival = 0;
      motionRef.current.arriving = true;
      motionRef.current.arrivalStart = performance.now();
    }
  }, [opening]);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const scene = sceneRef.current;
    const elements = cardRefs.current;
    const motion = motionRef.current;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const g = { width: 0, radius: 0, loaderWidth: 0, loaderRadius: 0, centerX: 0, centerY: 0, heroX: 0, heroY: 0, loaderScale: 1, heroScale: 1, exploreScale: 1 };
    let frameId;
    let lastTime;
    let lastCenter = -1;

    function wake() {
      if (motion.visible && frameId === undefined) frameId = requestAnimationFrame(frame);
    }
    wakeRef.current = wake;

    function render() {
      if (opening === "playing" || opening === "loading") return;
      const arrival = motion.arriving ? motion.arrival : 1;
      const hero = arrival * (1 - motion.mix);
      const expanded = arrival * motion.mix;
      const radius = g.loaderRadius * (1 - arrival) + g.radius * arrival;
      const cardScale = 1 + (g.loaderWidth / g.width - 1) * (1 - arrival);
      const pivotX = g.centerX * (1 - arrival) + g.heroX * hero;
      const pivotY = g.centerY * (1 - arrival) + g.heroY * hero;
      const scale = g.loaderScale * (1 - arrival) + g.heroScale * (hero + g.exploreScale * expanded);
      const pz = -radius * (1 - expanded);
      pivotRef.current.style.transform = `translate3d(${pivotX}px, ${pivotY}px, ${pz * scale}px) rotateX(${motion.pitch * expanded}rad) rotateY(${motion.yaw * arrival}rad) scale(${scale})`;
      scene.style.setProperty("--hero-reveal", hero);
      scene.style.setProperty("--explore-reveal", motion.mix);
      scene.classList.toggle("is-morphing", motion.arriving || motion.morph !== motion.morphTo);
      scene.classList.toggle("show-controls", motion.morph >= (motion.reduced ? 1 : 900 / 1300));

      let nearest = -1;
      let nearestDepth = -Infinity;
      const sinPitch = Math.sin(motion.pitch * expanded);
      const cosPitch = Math.cos(motion.pitch * expanded);
      const pulseTime = (performance.now() - motion.pulseStart) / 150;
      cards.forEach((card, index) => {
        const element = elements[index];
        if (!element) return;
        const { row, phi, isPole } = card;
        const theta = card.theta + (!isPole && row % 2 ? motion.yaw * 0.06 : 0);
        const x = radius * Math.cos(phi) * Math.sin(theta);
        const y = -radius * Math.sin(phi);
        const z = radius * Math.cos(phi) * Math.cos(theta);
        const normal = -sinPitch * Math.sin(phi) + cosPitch * Math.cos(phi) * Math.cos(theta + motion.yaw * arrival);
        const facing = clamp((normal - 0.12) / 0.4, 0, 1);
        const yawDistance = Math.abs(nearestAngle(theta + motion.yaw * arrival, 0));
        const heroWindow = clamp((heroYawLimit - yawDistance) / (10 * Math.PI / 180), 0, 1);
        const windowVisibility = 1 - hero * (1 - heroWindow);
        const rowDelay = Math.abs(row) * 0.08;
        const settling = motion.arriving ? ease((motion.arrival - rowDelay) / (1 - rowDelay)) : 1;
        const rowStart = (5 - Math.abs(row)) * 60 / 1300;
        const rowReveal = easeOutExpo(clamp((motion.morph - rowStart) / (1 - rowStart), 0, 1));
        const rowVisibility = Math.abs(row) >= 3 ? 1 - arrival * settling * (1 - rowReveal) : 1;
        const hoverScale = index === motion.hoverIndex && expanded > 0.9 ? 1.08 : 1;
        const pulseScale = index === motion.pulseIndex && pulseTime >= 0 && pulseTime < 1
          ? 1 + 0.08 * Math.sin(Math.PI * pulseTime) : 1;
        element.style.transform = `translate3d(calc(-50% + ${x}px), calc(-50% + ${y}px), ${z}px) rotateY(${theta}rad) rotateX(${phi}rad) scale(${cardScale * rowVisibility * hoverScale * pulseScale * (isPole ? 0.8 : 1)}) translateZ(0)`;
        element.style.opacity = clamp((facing + expanded * 0.1) * rowVisibility * windowVisibility, 0, 1);
        element.style.visibility = rowVisibility < 0.001 ? "hidden" : "visible";
        element.style.zIndex = Math.round(1000 + radius * normal);
        element.style.pointerEvents = facing > 0.15 && rowVisibility > 0.1 && windowVisibility > 0.1 && arrival > 0.99 ? "auto" : "none";
        if (row === 0 && normal > nearestDepth) {
          nearestDepth = normal;
          nearest = index;
        }
      });
      if (nearest !== lastCenter) {
        elements[lastCenter]?.classList.remove("is-center");
        elements[nearest]?.classList.add("is-center");
        lastCenter = nearest;
      }
    }

    function frame(now) {
      frameId = undefined;
      if (!motion.visible) return;
      const dt = Math.min(2.4, Math.max(0.5, (now - (lastTime ?? now)) / 16.67));
      lastTime = now;
      if (motion.arriving) {
        motion.arrival = ease((now - motion.arrivalStart) / (motion.reduced ? 250 : 1400));
        if (motion.arrival >= 1) {
          motion.arriving = false;
          onArrive();
        }
      }
      if (motion.morph !== motion.morphTo) {
        const duration = (motion.reduced ? 250 : 1300) * Math.abs(motion.morphTo - motion.morphFrom);
        const progress = clamp((now - motion.mixStart) / duration, 0, 1);
        motion.morph = motion.morphFrom + (motion.morphTo - motion.morphFrom) * progress;
        if (progress >= 1) motion.morph = motion.morphTo;
        motion.mix = easeOutExpo(motion.morph);
      }
      if (!motion.drag && !motion.selected) {
        if (Math.abs(motion.yawVelocity) > 0.00005 || Math.abs(motion.pitchVelocity) > 0.00005) {
          motion.yawTarget += motion.yawVelocity * dt;
          const nextPitch = adjustPitch(motion.pitchTarget, motion.pitchVelocity * dt);
          if (nextPitch === motion.pitchTarget) motion.pitchVelocity = 0;
          motion.pitchTarget = nextPitch;
          motion.yawVelocity *= Math.pow(0.86, dt);
          motion.pitchVelocity *= Math.pow(0.86, dt);
        } else if (motion.yawVelocity || motion.pitchVelocity) {
          motion.yawVelocity = 0;
          motion.pitchVelocity = 0;
          if (motion.morphTo === 0) motion.yawTarget = Math.round(motion.yawTarget / (twoPi / 21)) * (twoPi / 21);
          motion.idleUntil = now + 2200;
        } else if (!motion.reduced && !motion.hovered && now > motion.idleUntil && !motion.arriving) {
          motion.yawTarget += 0.0007 * dt;
        }
      }
      const smoothing = motion.reduced ? 1 : 1 - Math.pow(0.92, dt);
      motion.yaw += (motion.yawTarget - motion.yaw) * smoothing;
      motion.pitch += (motion.pitchTarget - motion.pitch) * smoothing;
      render();
      const transitioning = motion.arriving || motion.morph !== motion.morphTo ||
        now - motion.pulseStart < 150;
      const moving = !motion.reduced && !motion.selected && (!motion.hovered || motion.yawVelocity ||
        motion.pitchVelocity || Math.abs(motion.yawTarget - motion.yaw) > 0.0001 ||
        Math.abs(motion.pitchTarget - motion.pitch) > 0.0001);
      if (transitioning || moving) wake();
    }

    function resize() {
      const bounds = stage.getBoundingClientRect();
      const heroBounds = scene.closest(".legacy-hero").getBoundingClientRect();
      const stageCenterX = bounds.left + bounds.width / 2;
      const stageCenterY = bounds.top + bounds.height / 2;
      g.width = cardWidth();
      g.radius = g.width * 1.25 / (0.95 * latitudeStep);
      g.loaderWidth = loaderCardWidth();
      g.loaderRadius = g.loaderWidth * 1.25 / (0.95 * latitudeStep);
      g.centerX = window.innerWidth / 2 - stageCenterX;
      g.centerY = window.innerHeight / 2 - stageCenterY;
      g.heroX = heroBounds.left + heroBounds.width / 2 - stageCenterX +
        (window.innerWidth <= 900 ? 0 : window.innerWidth * 0.16);
      g.heroY = heroBounds.top + heroBounds.height / 2 - stageCenterY +
        (window.innerWidth <= 900 ? Math.min(120, heroBounds.height * 0.09) : 0);
      g.loaderScale = Math.min(1, Math.min(window.innerHeight * 0.88, window.innerWidth * 0.92) / (2 * g.loaderRadius));
      g.heroScale = window.innerWidth <= 900
        ? Math.min(0.75, window.innerWidth * 0.9 / (2 * g.radius))
        : Math.min(1, Math.min(window.innerHeight * 0.78, window.innerWidth * 0.59) / (2 * g.radius));
      const targetDiameter = Math.min(window.innerHeight * 0.9,
        window.innerWidth * (window.innerWidth <= 720 ? 0.92 : 0.8));
      const currentHeroDiameter = 2 * g.radius * g.heroScale;
      g.exploreScale = targetDiameter / currentHeroDiameter;
      stage.style.setProperty("--intro-plane-size", `${Math.min(bounds.width, bounds.height) * 0.3216}px`);
      stage.style.setProperty("--intro-circle-width", `${Math.min(bounds.width, bounds.height) * 0.3216}px`);
      stage.style.setProperty("--intro-target-width", `${g.loaderWidth}px`);
      stage.style.setProperty("--intro-target-height", `${g.loaderWidth * 1.25}px`);
      stage.style.setProperty("--opening-x", `${g.centerX}px`);
      stage.style.setProperty("--opening-y", `${g.centerY}px`);
      stage.style.setProperty("--legacy-card-width", `${g.width}px`);
      scene.style.setProperty("--legacy-card-height", `${g.width * 1.25}px`);
      elements.forEach((element, index) => {
        const { theta, phi } = cards[index];
        const x = g.loaderRadius * Math.cos(phi) * Math.sin(theta);
        const y = -g.loaderRadius * Math.sin(phi);
        const z = g.loaderRadius * Math.cos(phi) * Math.cos(theta);
        element.style.setProperty("--wall-x", `${g.centerX + x * g.loaderScale}px`);
        element.style.setProperty("--wall-y", `${g.centerY + y * g.loaderScale}px`);
        element.style.setProperty("--wall-depth", `${(z - g.loaderRadius) * g.loaderScale}px`);
        element.style.setProperty("--wall-angle", `${theta}rad`);
        element.style.setProperty("--wall-tilt", `${phi}rad`);
        element.style.setProperty("--wall-scale", g.loaderScale);
        element.style.setProperty("--wall-opacity", cards[index].isPole ? 0 : 1);
      });
      if (motion.visible) render();
      wake();
    }

    const observer = new ResizeObserver(resize);
    const visibility = new IntersectionObserver(([entry]) => {
      motion.inViewport = entry.isIntersecting;
      motion.visible = motion.inViewport || motion.morph > 0 || motion.morphTo > 0;
      lastTime = undefined;
      if (motion.visible) wake();
    }, { rootMargin: "-40% 0px -40% 0px" });
    const onPreference = () => { motion.reduced = preference.matches; wake(); };
    const onWheel = (event) => {
      if (opening || motion.selected) return;
      event.preventDefault();
      motion.yawTarget += (event.deltaX + event.deltaY) * 0.002;
      motion.yawVelocity = 0;
      motion.idleUntil = performance.now() + 2500;
      wake();
    };
    observer.observe(stage);
    visibility.observe(scene.closest(".legacy-hero-frame"));
    stage.addEventListener("wheel", onWheel, { passive: false });
    preference.addEventListener("change", onPreference);
    onPreference();
    resize();
    return () => {
      observer.disconnect();
      visibility.disconnect();
      stage.removeEventListener("wheel", onWheel);
      preference.removeEventListener("change", onPreference);
      cancelAnimationFrame(frameId);
      wakeRef.current = null;
    };
  }, [cards, onArrive, opening, stageRef]);

  useEffect(() => {
    const motion = motionRef.current;
    motion.morphFrom = motion.morph;
    motion.morphTo = mode === "explore" ? 1 : 0;
    motion.mixStart = performance.now();
    motion.selected = Boolean(selected);
    motion.visible = motion.inViewport || mode === "explore" || motion.morph > 0;
    if (focusedCard && mode === "explore") {
      motion.yawTarget += nearestAngle(-focusedCard.theta, motion.yawTarget);
      motion.pitchTarget = clamp(-focusedCard.phi, -maxPitch, maxPitch);
      motion.pulseIndex = cards.indexOf(focusedCard);
      motion.pulseStart = motion.mixStart;
    } else if (mode === "explore") motion.pitchTarget = initialExplorePitch;
    else motion.pitchTarget = 0;
    wakeRef.current?.();
  }, [mode, focusedCard, selected, cards]);

  function startDrag(event) {
    if (opening || selected || !event.isPrimary || event.button !== 0) return;
    const motion = motionRef.current;
    motion.yawVelocity = 0;
    motion.pitchVelocity = 0;
    motion.drag = { id: event.pointerId, x: event.clientX, y: event.clientY, originX: event.clientX, originY: event.clientY, moved: false };
    motion.suppressClick = false;
  }

  function movePointer(event) {
    const motion = motionRef.current;
    const drag = motion.drag;
    if (!drag || drag.id !== event.pointerId) return;
    if (!drag.moved && Math.hypot(event.clientX - drag.originX, event.clientY - drag.originY) > 6) {
      drag.moved = true;
      motion.suppressClick = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (!drag.moved) return;
    const dx = (event.clientX - drag.x) * 0.006;
    const dy = (event.clientY - drag.y) * 0.006;
    motion.yawTarget += dx;
    motion.yawVelocity = dx * 0.25;
    if (mode === "explore") {
      motion.pitchTarget = adjustPitch(motion.pitchTarget, -dy);
      motion.pitchVelocity = -dy * 0.25;
    }
    drag.x = event.clientX;
    drag.y = event.clientY;
    wakeRef.current?.();
  }

  function finishDrag(event) {
    const motion = motionRef.current;
    if (motion.drag?.id !== event.pointerId) return;
    motion.drag = null;
    motion.idleUntil = performance.now() + 2500;
    if (motion.suppressClick) window.setTimeout(() => { motion.suppressClick = false; }, 0);
    wakeRef.current?.();
  }

  function onKeys(event) {
    if (opening || selected) return;
    const motion = motionRef.current;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      motion.yawTarget += (event.key === "ArrowRight" ? 1 : -1) * twoPi / 21;
    } else if (mode === "explore" && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
      event.preventDefault();
      motion.pitchTarget = adjustPitch(motion.pitchTarget, (event.key === "ArrowDown" ? 1 : -1) * latitudeStep);
    } else return;
    motion.idleUntil = performance.now() + 2500;
    wakeRef.current?.();
  }

  return (
    <div className="legacy-scene" ref={sceneRef} data-mode={mode} data-opening={opening || undefined}>
      <div className="legacy-scene-stage" ref={stageRef} data-intro={opening === "playing" || opening === "loading" ? opening : undefined}
        role="group" aria-label="Legacy projects and achievements. Drag or use arrow keys to rotate." tabIndex={opening ? -1 : 0}
        onKeyDown={onKeys} onPointerDown={startDrag} onPointerMove={movePointer}
        onPointerUp={finishDrag} onPointerCancel={finishDrag} onLostPointerCapture={finishDrag}
        onPointerLeave={() => { motionRef.current.hovered = false; wakeRef.current?.(); }}>
        <div className="legacy-sphere-pivot" ref={pivotRef}>
          {cards.map((card, index) => (
            <button type="button" key={`${card.row}-${card.column}`} className="legacy-tile"
              ref={(node) => { cardRefs.current[index] = node; }}
              aria-label={`${card.entry.title}${card.entry.year ? `, ${card.entry.year}` : ""}`}
              tabIndex={opening ? -1 : 0}
              onPointerEnter={() => { motionRef.current.hovered = true; motionRef.current.hoverIndex = index; wakeRef.current?.(); }}
              onPointerLeave={() => { motionRef.current.hovered = false; motionRef.current.hoverIndex = -1; wakeRef.current?.(); }}
              onClick={() => {
                if (motionRef.current.suppressClick) return;
                if (mode === "hero") onExplore(card);
                else onOpen(card.entry);
              }}>
              <img src={card.entry.thumb} alt="" draggable="false" loading={opening ? "eager" : "lazy"} decoding="async" />
              <span className="legacy-tile-caption">{card.entry.title}{card.entry.year && <small>{card.entry.year}</small>}</span>
            </button>
          ))}
        </div>
        <div className="legacy-opening-mark" aria-hidden="true">
          <span className="legacy-opening-counter">001</span><img src={logo} width="28" height="24" alt="" /><span>Legacy</span>
        </div>
      </div>
      {mode === "explore" && (
        <>
          <button type="button" className="legacy-back" onClick={onBack}>← Back</button>
          <p className="legacy-explore-hint">Drag to rotate · Click a card to open</p>
        </>
      )}
    </div>
  );
}
