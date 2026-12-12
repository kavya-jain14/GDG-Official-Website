import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const RING_DEFAULT = 32;
const RING_PAD = 10;

export default function CursorTrail({ legacy = false }) {
  const [isDesktop, setIsDesktop] = useState(false);
  const cursorRef = useRef(null);
  const ringRef = useRef(null);
  const dotRef = useRef(null);
  const labelRef = useRef(null);

  useEffect(() => {
    const pointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const checkDevice = () => setIsDesktop(pointer.matches);
    checkDevice();
    pointer.addEventListener("change", checkDevice);
    return () => pointer.removeEventListener("change", checkDevice);
  }, []);

  useEffect(() => {
    if (!isDesktop) return;
    if (legacy) document.documentElement.classList.add("legacy-cursor-ready");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const position = {
      x: -100,
      y: -100,
      ringX: -100,
      ringY: -100,
      dotX: -100,
      dotY: -100,
      size: RING_DEFAULT,
    };
    let frame;
    let lockElement = null;
    let lockRect = null;
    let interactive = false;
    let label = "";

    // Cache target geometry in input/scroll handlers, never in the animation loop.
    const updateTarget = (target, refresh = false) => {
      if (!(target instanceof Element)) return;
      const nextLock = target.closest("[data-cursor-lock]");
      if (nextLock !== lockElement || refresh) {
        lockElement = nextLock;
        lockRect = nextLock?.getBoundingClientRect() ?? null;
      }
      interactive = Boolean(target.closest("a, button, [role='button']"));
      const nextLabel =
        target.closest("[data-cursor-label]")?.dataset.cursorLabel ?? "";
      if (nextLabel !== label) {
        label = nextLabel;
        labelRef.current.textContent = label;
        labelRef.current.style.opacity = label ? "1" : "0";
        ringRef.current.style.backgroundColor = label
          ? "#141414"
          : "transparent";
        dotRef.current.style.opacity = label ? "0" : "1";
      }
    };
    const wake = () => {
      if (frame === undefined) frame = requestAnimationFrame(loop);
    };
    function loop() {
      frame = undefined;
      const lockX = lockRect ? lockRect.left + lockRect.width / 2 : 0;
      const lockY = lockRect ? lockRect.top + lockRect.height / 2 : 0;
      const locked =
        lockRect &&
        Math.hypot(position.x - lockX, position.y - lockY) <=
          lockRect.width / 2;
      const targetX = locked ? lockX : position.x;
      const targetY = locked ? lockY : position.y;
      const targetSize = label
        ? 64
        : locked
          ? lockRect.width + RING_PAD
          : interactive
            ? 40
            : RING_DEFAULT;
      const ringLerp = reducedMotion.matches ? 1 : locked ? 0.28 : 0.18;
      const dotLerp = reducedMotion.matches ? 1 : locked ? 0.35 : 0.3;
      position.ringX += (targetX - position.ringX) * ringLerp;
      position.ringY += (targetY - position.ringY) * ringLerp;
      position.dotX += (targetX - position.dotX) * dotLerp;
      position.dotY += (targetY - position.dotY) * dotLerp;
      position.size +=
        (targetSize - position.size) * (reducedMotion.matches ? 1 : 0.22);
      const dx = position.dotX - position.ringX;
      const dy = position.dotY - position.ringY;
      const distance = Math.hypot(dx, dy);
      if (distance > 30) {
        position.dotX = position.ringX + (dx * 30) / distance;
        position.dotY = position.ringY + (dy * 30) / distance;
      }
      cursorRef.current.style.transform = `translate3d(${position.ringX}px, ${position.ringY}px, 0)`;
      ringRef.current.style.transform = `translate(-50%, -50%) scale(${position.size / RING_DEFAULT})`;
      dotRef.current.style.transform = `translate3d(${position.dotX}px, ${position.dotY}px, 0) translate(-50%, -50%)`;
      const remaining =
        Math.abs(targetX - position.ringX) +
        Math.abs(targetY - position.ringY) +
        Math.abs(targetX - position.dotX) +
        Math.abs(targetY - position.dotY) +
        Math.abs(targetSize - position.size);
      if (remaining > 0.1) wake();
    }
    const handleMove = (event) => {
      if (event.pointerType === "touch") return;
      position.x = event.clientX;
      position.y = event.clientY;
      updateTarget(event.target, true);
      cursorRef.current.style.opacity = "1";
      dotRef.current.style.opacity = label ? "0" : "1";
      wake();
    };
    const refreshTarget = () => {
      updateTarget(document.elementFromPoint(position.x, position.y), true);
      wake();
    };
    const hide = () => {
      cursorRef.current.style.opacity = "0";
      dotRef.current.style.opacity = "0";
    };
    window.addEventListener("pointermove", handleMove, { capture: true });
    window.addEventListener("scroll", refreshTarget, {
      capture: true,
      passive: true,
    });
    window.addEventListener("resize", refreshTarget);
    window.addEventListener("blur", hide);
    document.documentElement.addEventListener("pointerleave", hide);
    return () => {
      if (legacy) document.documentElement.classList.remove("legacy-cursor-ready");
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", handleMove, { capture: true });
      window.removeEventListener("scroll", refreshTarget, { capture: true });
      window.removeEventListener("resize", refreshTarget);
      window.removeEventListener("blur", hide);
      document.documentElement.removeEventListener("pointerleave", hide);
    };
  }, [isDesktop, legacy]);

  // Native cursors stay enabled, including before mount and on coarse pointers.
  if (!isDesktop) return null;
  return createPortal(
    <>
      <div
        ref={cursorRef}
        data-site-cursor
        aria-hidden="true"
        className="pointer-events-none fixed z-[9999]"
        style={{
          left: 0,
          top: 0,
          opacity: 0,
          transform: "translate3d(-100px, -100px, 0)",
          willChange: "transform",
          filter: legacy ? "none" : "drop-shadow(0px 6px 10px rgba(255, 215, 0, 0.5))",
        }}
      >
        <div
          ref={ringRef}
          className="absolute border-[2px] border-[#7db7ff] rounded-full"
          style={{
            width: RING_DEFAULT,
            height: RING_DEFAULT,
            ...(legacy ? { borderColor: "var(--pastel-blue)", transition: "background-color .35s cubic-bezier(.22,1,.36,1)" } : {}),
            transform: "translate(-50%, -50%)",
          }}
        />
        <span
          ref={labelRef}
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            transform: "translate(-50%, -50%)",
            color: legacy ? "var(--pastel-blue)" : "#a6cfff",
            font: "500 11px monospace",
            letterSpacing: ".08em",
            opacity: 0,
          }}
        />
      </div>
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed z-[9999]"
        style={{
          left: 0,
          top: 0,
          opacity: 0,
          transform: "translate3d(-100px, -100px, 0)",
          willChange: "transform",
        }}
      >
        <div className="w-[5px] h-[5px] bg-[#a6cfff] rounded-full" style={legacy ? { background: "var(--pastel-blue)" } : undefined} />
      </div>
    </>,
    document.body,
  );
}
