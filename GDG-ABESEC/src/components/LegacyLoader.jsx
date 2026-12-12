import { useId, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import "../styles/LegacyLoader.css";

gsap.registerPlugin(CustomEase);
const revealEase = CustomEase.create("gdg-loader-reveal", ".76,0,.24,1");

export default function LegacyLoader({ onComplete, onReveal }) {
  const reveal = useRef(onReveal);
  reveal.current = onReveal;
  const root = useRef(null);
  const finish = useRef(onComplete);
  finish.current = onComplete;
  const maskId = `gdg-loader-${useId().replace(/:/g, "")}`;

  useLayoutEffect(() => {
    const element = root.current;
    const html = document.documentElement;
    const previousOverflow = html.style.overflow;
    const background = [...document.querySelectorAll(".legacy-page main, .archive-footer, .gdg-site-header")];
    const previousInert = background.map((node) => node.inert);
    background.forEach((node) => { node.inert = true; });
    html.classList.add("is-loading");
    html.classList.add("legacy-loader-mounted");
    html.style.overflow = "hidden";
    window.__lenis?.stop();
    let frame;
    let finished = false;
    const restore = () => {
      html.classList.remove("is-loading", "legacy-loader-mounted");
      html.style.overflow = previousOverflow;
      background.forEach((node, index) => { node.inert = previousInert[index]; });
      window.__lenis?.start();
    };
    const complete = () => {
      if (finished) return;
      finished = true;
      element.style.pointerEvents = "none";
      restore();
      finish.current?.();
    };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const progress = { value: 0 };
    const counter = element.querySelector(".loader-counter");
    const updateViewport = () => {
      element.querySelector(".loader-mask").setAttribute("viewBox", `0 0 ${innerWidth} ${innerHeight}`);
      const hole = element.querySelector(".loader-opening");
      hole.setAttribute("cx", innerWidth / 2);
      hole.setAttribute("cy", innerHeight / 2);
    };
    updateViewport();
    window.addEventListener("resize", updateViewport);
    const context = gsap.context(() => {
      const timeline = gsap.timeline({ paused: true, onComplete: complete });
      if (reduced.matches) {
        timeline.call(() => reveal.current?.(), [], .1);
        timeline.to(element, { opacity: 0, duration: .25 }, 0);
      } else {
        const bars = gsap.utils.toArray(".loader-bar");
        gsap.set(bars, { svgOrigin: "0 0", x: (i) => -81 + i * 54, y: 0, rotation: 0, opacity: 0 });
        timeline
          .to(".loader-line", { scaleX: 1, duration: .45, ease: "power2.out" }, 0)
          .to(".loader-line", { opacity: 0, duration: .12 }, .45)
          .set(bars, { opacity: 1 }, .45)
          .to(bars, {
            x: (i) => i < 2 ? -40 : 40,
            y: (i) => i % 2 ? 16 : -16,
            rotation: (i) => [-35, 35, 35, -35][i],
            duration: .62, stagger: .06, ease: "power2.out",
          }, .45)
          .to(".loader-progress", { opacity: 1, duration: .12 }, 1.25)
          .to(".loader-fill", { scaleX: 1, duration: 1.4, ease: "power2.inOut" }, 1.25)
          .to(".loader-pointer", { x: 240, duration: 1.4, ease: "power2.inOut" }, 1.25)
          .to(progress, {
            value: 100, duration: 1.4, ease: "power2.inOut",
            onUpdate: () => { counter.textContent = `${Math.round(progress.value).toString().padStart(3, "0")}%`; },
          }, 1.25)
          .to(".loader-content", { opacity: 0, duration: .2 }, 2.65)
          .call(() => {
            html.classList.remove("is-loading");
            reveal.current?.();
          }, [], 2.93)
          .to(".loader-opening", {
            attr: { r: () => Math.hypot(innerWidth, innerHeight) / 2 + 40 },
            duration: .7, ease: revealEase,
          }, 2.65);
      }
      // Wall-clock playback keeps the scroll lock bounded even after a throttled frame.
      const started = performance.now();
      const tick = () => {
        timeline.time(Math.min((performance.now() - started) / 1000, timeline.duration()), false);
        if (!finished) frame = setTimeout(tick, 16);
      };
      frame = setTimeout(tick, 16);
    }, element);
    return () => {
      clearTimeout(frame);
      context.revert();
      window.removeEventListener("resize", updateViewport);
      restore();
    };
  }, []);

  return (
    <div className="loader-container" ref={root} role="status" aria-label="Loading archive">
      <svg className="loader-mask" aria-hidden="true" preserveAspectRatio="none">
        <defs><mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
          <rect width="100%" height="100%" fill="white" />
          <circle className="loader-opening" r="0" fill="black" />
        </mask></defs>
        <rect width="100%" height="100%" fill="var(--gdg-background)" mask={`url(#${maskId})`} />
      </svg>
      <div className="loader-content" aria-hidden="true">
        <div className="loader-line" />
        <svg className="loader-logo" viewBox="-130 -60 260 120">
          {["red", "blue", "green", "yellow"].map((color) => (
            <g className="loader-bar" key={color}>
              <rect x="-27" y="-8" width="54" height="16" rx="8" fill={`var(--pastel-${color})`} />
            </g>
          ))}
        </svg>
        <div className="loader-progress">
          <div className="loader-track"><div className="loader-fill" /></div>
          <span className="loader-pointer"><i /></span>
          <span className="loader-counter">000%</span>
        </div>
      </div>
    </div>
  );
}
