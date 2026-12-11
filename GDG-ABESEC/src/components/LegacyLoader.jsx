import { useId, useLayoutEffect, useMemo, useRef } from "react";
import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";
import logoSource from "../../public/google-developers-svgrepo-com.svg?raw";
import { people } from "../data/legacy";

gsap.registerPlugin(CustomEase);
const revealEase = CustomEase.create("legacy-reveal", "0.76,0,0.24,1");

export const LEGACY_SESSION_KEY = "gdg-legacy-intro-v3";

export default function LegacyLoader({ onComplete }) {
  const root = useRef(null);
  const counter = useRef(null);
  const status = useRef(null);
  const hole = useRef(null);
  const logo = useRef(null);
  const maskId = useId().replaceAll(":", "");
  const size = useMemo(
    () => ({ width: window.innerWidth, height: window.innerHeight }),
    [],
  );
  const paths = useMemo(() => {
    const asset = new DOMParser().parseFromString(logoSource, "image/svg+xml");
    return [...asset.querySelectorAll("path")].map((path) => ({
      d: path.getAttribute("d"),
      fill: path.getAttribute("fill"),
    }));
  }, []);

  useLayoutEffect(() => {
    let disposed = false;
    let frame;
    let settled = 0;
    let displayed = 1;
    let previousTime = performance.now();
    const started = previousTime;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const previousOverflow = document.documentElement.style.overflow;
    const background = [
      ...document.querySelectorAll(
        ".legacy-page > main, .archive-footer, .gdg-site-header",
      ),
    ];
    const previousInert = background.map((element) => element.inert);
    background.forEach((element) => {
      element.inert = true;
    });
    document.documentElement.style.overflow = "hidden";
    window.__lenis?.stop();
    const complete = () => {
      try {
        sessionStorage.setItem(LEGACY_SESSION_KEY, "seen");
      } catch {
        /* Storage can be disabled in private browsing. */
      }
      onComplete();
    };
    const q = gsap.utils.selector(root.current);
    const entrance = [
      ".gdg-site-header",
      ".archive-hero-top",
      ".archive-hero h1 .archive-letter",
      ".archive-hero-mark",
      ".archive-hero-bottom",
      ".archive-ribbon",
    ];
    let sequence;
    const context = gsap.context(() => {
      sequence = gsap.timeline({ paused: true, onComplete: complete });
      if (reduced) {
        sequence.to(root.current, { opacity: 0, duration: 0.3 });
        return;
      }
      gsap.set(entrance, { opacity: 0 });
      const expansion = { scale: 1 };
      const expandScale = Math.max(size.width / 28, size.height / 124) * 1.2;
      sequence
        .to(
          q("[data-side='left']"),
          { strokeDashoffset: 0, duration: 0.8, ease: "power2.inOut" },
          0.3,
        )
        .to(
          q("[data-side='right']"),
          { strokeDashoffset: 0, duration: 0.8, ease: "power2.inOut" },
          0.45,
        )
        .to(
          q(".archive-loader-bracket"),
          { fillOpacity: 1, duration: 0.3 },
          1.25,
        )
        .addLabel("expand", 1.8)
        .to(
          q(".archive-loader-labels"),
          { opacity: 0, duration: 0.3 },
          "expand",
        )
        .set(hole.current, { opacity: 1 }, "expand")
        .to(
          expansion,
          {
            scale: expandScale,
            duration: 1.2,
            ease: revealEase,
            onUpdate: () => {
              const transform = `scale(${expansion.scale})`;
              hole.current?.setAttribute("transform", transform);
              logo.current?.setAttribute("transform", transform);
            },
          },
          "expand",
        )
        .to(
          ".gdg-site-header",
          { opacity: 1, duration: 0.4, clearProps: "opacity" },
          "expand+=0.48",
        )
        .to(
          [".archive-hero-top", ".archive-hero-mark", ".archive-hero-bottom"],
          { opacity: 1, duration: 0.5, clearProps: "opacity" },
          "expand+=0.48",
        )
        .fromTo(
          ".archive-hero h1 .archive-letter",
          { y: 45, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            stagger: 0.035,
            duration: 0.5,
            ease: "power3.out",
            clearProps: "transform,opacity",
            immediateRender: false,
          },
          "expand+=0.48",
        )
        .fromTo(
          ".archive-ribbon",
          { x: -60, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.65,
            ease: "power3.out",
            clearProps: "transform,opacity",
            immediateRender: false,
          },
          "expand+=0.48",
        );
    });
    let revealStarted;
    const advance = (now) => {
      if (disposed) return;
      const elapsed = (now - revealStarted) / 1000;
      // Use elapsed time so GSAP lag smoothing cannot prolong the blocking overlay.
      sequence.time(Math.min(elapsed, sequence.duration()), false);
      if (elapsed < sequence.duration()) frame = requestAnimationFrame(advance);
    };

    const images = [
      "/logo.webp",
      ...people
        .slice(0, 4)
        .map((person) => person.photo)
        .filter(Boolean),
    ];
    const tasks = images.map((src) => {
      const image = new Image();
      image.src = src;
      return image.decode();
    });
    tasks.push(
      document.fonts.load('400 24px "Anton"'),
      document.fonts.load('500 12px "IBM Plex Mono"'),
      document.fonts.load('500 30px "Caveat"'),
    );
    tasks.forEach((task) => {
      task.then(
        () => {
          settled += 1;
        },
        () => {
          settled += 1;
        },
      );
    });
    const tick = (now) => {
      if (disposed) return;
      window.__lenis?.stop();
      const elapsed = now - started;
      const target = Math.min(
        (100 * settled) / tasks.length,
        (100 * elapsed) / 2200,
      );
      displayed = Math.max(
        displayed,
        displayed +
          (target - displayed) * (1 - Math.exp(-(now - previousTime) / 85)),
      );
      previousTime = now;
      const finished =
        elapsed >= 5000 ||
        (settled === tasks.length && elapsed >= 2200 && displayed > 99.5);
      counter.current.textContent = String(
        finished ? 100 : Math.min(99, Math.floor(displayed)),
      ).padStart(3, "0");
      if (finished || reduced) {
        counter.current.textContent = "100";
        status.current.textContent = "READY";
        revealStarted = now;
        frame = requestAnimationFrame(advance);
      } else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      context.revert();
      background.forEach((element, i) => {
        element.inert = previousInert[i];
      });
      document.documentElement.style.overflow = previousOverflow;
      window.__lenis?.start();
    };
  }, [onComplete, size]);

  return (
    <div
      ref={root}
      className="archive-loader"
      role="status"
      aria-label="Loading the GDG ABESEC archive"
      aria-live="off"
    >
      <svg
        className="archive-loader-mask"
        viewBox={`0 0 ${size.width} ${size.height}`}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <mask
            id={maskId}
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width={size.width}
            height={size.height}
            style={{ maskType: "luminance" }}
          >
            <rect width={size.width} height={size.height} fill="white" />
            <g transform={`translate(${size.width / 2} ${size.height / 2})`}>
              <g ref={hole} opacity="0">
                <rect x="-14" y="-62" width="28" height="124" fill="black" />
              </g>
            </g>
          </mask>
        </defs>
        <rect
          width={size.width}
          height={size.height}
          fill="black"
          mask={`url(#${maskId})`}
        />
        <g transform={`translate(${size.width / 2} ${size.height / 2})`}>
          <g ref={logo}>
            <g transform="translate(-128 -62)">
              {paths.map((path, index) => (
                <path
                  key={index}
                  className="archive-loader-bracket"
                  data-side={index < 2 ? "right" : "left"}
                  d={path.d}
                  fill={path.fill}
                  fillOpacity="0"
                  stroke={path.fill}
                  strokeWidth="1.5"
                  pathLength="1"
                  strokeDasharray="1"
                  strokeDashoffset="1"
                />
              ))}
            </g>
          </g>
        </g>
      </svg>
      <div className="archive-loader-labels">
        <span className="archive-loader-top-left">Google Developer Groups</span>
        <span className="archive-loader-top-right">ABESEC · Legacy</span>
        <div className="archive-loader-counter">
          <span ref={counter}>001</span>
          <sup>%</sup>
        </div>
        <span className="archive-loader-status">
          <span ref={status}>Loading archive</span> <i aria-hidden="true">▮</i>
        </span>
      </div>
    </div>
  );
}
