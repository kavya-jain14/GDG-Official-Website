import { useId, useLayoutEffect, useEffect, useRef } from "react";
import { gsap } from "gsap";

export default function LegacyVisual({ item, hovered }) {
  const root = useRef(null);
  const timeline = useRef(null);
  const rate = useRef(1);
  const clipId = useId().replaceAll(":", "");
  const rankNumber = Number(item.rank?.match(/^\d+/)?.[0] ?? 0);
  const rankSuffix = item.rank?.replace(/^\d+/, "") ?? "";

  useEffect(() => {
    rate.current = hovered ? 2 : 1;
    timeline.current?.timeScale(rate.current);
  }, [hovered]);

  useLayoutEffect(() => {
    if (!root.current) return;
    const element = root.current;
    const q = gsap.utils.selector(element);
    let visible = false;
    const sync = () => {
      const active = visible && !document.hidden;
      element.dataset.active = String(active);
      timeline.current?.paused(!active);
    };
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 0.8 });
      timeline.current = tl;
      switch (item.visual) {
        case "study":
          tl.fromTo(
            q(".study-card"),
            { y: 16, rotation: -8 },
            {
              y: 0,
              rotation: 0,
              duration: 0.6,
              stagger: 0.18,
              ease: "back.out(1.4)",
            },
          )
            .to(
              q(".study-front"),
              { scaleX: 0, transformOrigin: "50% 50%", duration: 0.22 },
              1,
            )
            .to(q(".study-front"), { scaleX: 1, duration: 0.3 }, 1.22)
            .fromTo(
              q(".study-progress"),
              { strokeDashoffset: 1 },
              { strokeDashoffset: 0, duration: 2.2, ease: "power2.inOut" },
              0.3,
            )
            .to(
              q(".study-card"),
              { y: -5, stagger: 0.08, yoyo: true, repeat: 1, duration: 0.3 },
              2.4,
            );
          break;
        case "resume":
          tl.fromTo(
            q(".resume-scan"),
            { y: 0, opacity: 0 },
            { opacity: 1, duration: 0.2 },
          )
            .to(q(".resume-scan"), { y: 116, duration: 2.2, ease: "none" }, 0.2)
            .fromTo(
              q(".resume-highlight"),
              { opacity: 0.1 },
              { opacity: 1, duration: 0.3, stagger: 0.4 },
              0.5,
            )
            .fromTo(
              q(".visual-count"),
              { textContent: 0 },
              {
                textContent: 87,
                snap: { textContent: 1 },
                duration: 1.8,
                ease: "power1.out",
              },
              0.5,
            )
            .to(q(".resume-scan"), { opacity: 0, duration: 0.2 }, 2.4);
          break;
        case "shield":
          tl.fromTo(
            q(".report"),
            { opacity: 0, scale: 0.7 },
            { opacity: 1, scale: 1, duration: 0.4, stagger: 0.25 },
          )
            .to(
              q(".report-left"),
              {
                x: 95,
                y: 10,
                scale: 0.2,
                opacity: 0,
                duration: 1.1,
                stagger: 0.2,
                ease: "power2.in",
              },
              0.7,
            )
            .to(
              q(".report-right"),
              {
                x: -95,
                y: -10,
                scale: 0.2,
                opacity: 0,
                duration: 1.1,
                ease: "power2.in",
              },
              1,
            )
            .fromTo(
              q(".shield-lock"),
              { y: -14 },
              { y: 0, duration: 0.3, ease: "back.out(2)" },
              2,
            )
            .fromTo(
              q(".shield-outline"),
              { scale: 1 },
              {
                scale: 1.04,
                transformOrigin: "50% 50%",
                yoyo: true,
                repeat: 1,
                duration: 0.25,
              },
              2.15,
            );
          break;
        case "movies":
          tl.fromTo(
            q(".movie-strip"),
            { x: 0 },
            { x: -288, duration: 4, ease: "none" },
          ).fromTo(
            q(".movie-star"),
            { fill: "#494949", scale: 0.8 },
            {
              fill: getComputedStyle(element).getPropertyValue("--pastel-yellow").trim(),
              scale: 1,
              transformOrigin: "50% 50%",
              duration: 0.3,
              stagger: 0.2,
            },
            0.6,
          );
          break;
        case "award":
          tl.fromTo(
            q(".award-outline"),
            { strokeDashoffset: 1 },
            { strokeDashoffset: 0, duration: 1.1, ease: "power2.inOut" },
          )
            .fromTo(
              q(".award-ribbons"),
              { scaleY: 0.6, opacity: 0 },
              {
                scaleY: 1,
                opacity: 1,
                transformOrigin: "50% 0%",
                duration: 0.6,
              },
              0.5,
            )
            .fromTo(
              q(".award-shine"),
              { x: -200 },
              { x: 400, duration: 1.1, ease: "power1.inOut" },
              1.6,
            );
          if (rankNumber > 0) {
            tl.fromTo(
              q(".visual-count"),
              { textContent: 0 },
              {
                textContent: rankNumber,
                snap: { textContent: 1 },
                duration: 1.4,
                ease: "power2.out",
              },
              0.35,
            );
          }
          break;
        default:
          tl.fromTo(
            q(".visual-fallback"),
            { yPercent: 0 },
            {
              yPercent: -25,
              duration: 8,
              yoyo: true,
              repeat: 1,
              ease: "sine.inOut",
            },
          );
      }
      tl.timeScale(rate.current);
      sync();
      return () => {
        timeline.current = null;
      };
    });
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        sync();
      },
      { threshold: 0.05 },
    );
    observer.observe(element.closest(".archive-card") ?? element);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      media.revert();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [item.visual, rankNumber]);

  if (!item.visual && !item.image) return null;
  return (
    <div
      className={`archive-visual visual-${item.visual ?? "screenshot"}`}
      ref={root}
      data-hovered={hovered}
      data-active="false"
      role="img"
      aria-label={
        item.visual === "award" ? item.rank : `${item.title} animated preview`
      }
    >
      {!item.visual ? (
        <img
          className="visual-fallback"
          src={item.image}
          alt=""
          loading="lazy"
          decoding="async"
        />
      ) : (
        <svg viewBox="0 0 320 180" aria-hidden="true">
          {item.visual === "study" && (
            <>
              <g className="study-card">
                <rect
                  x="50"
                  y="36"
                  width="136"
                  height="112"
                  rx="12"
                  fill="#d6d0c4"
                  stroke="#141414"
                  strokeWidth="2"
                />
              </g>
              <g className="study-card">
                <rect
                  x="62"
                  y="28"
                  width="136"
                  height="112"
                  rx="12"
                  fill="var(--pastel-yellow)"
                  stroke="#141414"
                  strokeWidth="2"
                />
              </g>
              <g className="study-card study-front">
                <rect
                  x="74"
                  y="20"
                  width="136"
                  height="112"
                  rx="12"
                  fill="#f4f1ea"
                  stroke="#141414"
                  strokeWidth="2"
                />
                <text x="88" y="47" className="visual-label">
                  REVISION / 03
                </text>
                <path
                  d="M89 64h102M89 78h76M89 92h90M89 106h56"
                  stroke="#141414"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </g>
              <circle
                cx="256"
                cy="93"
                r="31"
                fill="none"
                stroke="#ffffff24"
                strokeWidth="7"
              />
              <circle
                className="study-progress"
                cx="256"
                cy="93"
                r="31"
                fill="none"
                stroke="var(--pastel-blue)"
                strokeWidth="7"
                pathLength="1"
                strokeDasharray="1"
                transform="rotate(-90 256 93)"
              />
              <path
                d="m244 94 8 8 16-19"
                fill="none"
                stroke="#f4f1ea"
                strokeWidth="4"
              />
            </>
          )}
          {item.visual === "resume" && (
            <>
              <rect
                x="54"
                y="16"
                width="147"
                height="150"
                rx="9"
                fill="#f4f1ea"
              />
              <circle cx="79" cy="42" r="10" fill="var(--pastel-blue)" />
              <path d="M99 35h75M99 47h52" stroke="#141414" strokeWidth="5" />
              <g fill="var(--pastel-green)">
                <rect
                  className="resume-highlight"
                  x="70"
                  y="65"
                  width="113"
                  height="7"
                  rx="3"
                />
                <rect
                  className="resume-highlight"
                  x="70"
                  y="92"
                  width="90"
                  height="7"
                  rx="3"
                />
                <rect
                  className="resume-highlight"
                  x="70"
                  y="119"
                  width="104"
                  height="7"
                  rx="3"
                />
              </g>
              <path
                d="M70 80h100M70 107h113M70 134h90M70 147h70"
                stroke="#99948a"
                strokeWidth="3"
              />
              <path
                className="resume-scan"
                d="M46 31h163"
                stroke="var(--pastel-blue)"
                strokeWidth="3"
              />
              <circle cx="254" cy="86" r="34" fill="var(--pastel-green)" />
              <text
                className="visual-count visual-big"
                style={rankNumber >= 1000 ? { fontSize: 30 } : undefined}
                x="254"
                y="98"
                textAnchor="middle"
              >
                87
              </text>
              <text
                className="visual-label visual-light"
                x="254"
                y="140"
                textAnchor="middle"
              >
                MATCH SCORE
              </text>
            </>
          )}
          {item.visual === "shield" && (
            <>
              <path
                className="shield-outline"
                d="M160 18 213 39v43c0 34-22 61-53 78-31-17-53-44-53-78V39Z"
                fill="var(--pastel-green)"
                stroke="#f4f1ea"
                strokeWidth="3"
              />
              <g className="report report-left">
                <rect
                  x="20"
                  y="40"
                  width="56"
                  height="29"
                  rx="10"
                  fill="#f4f1ea"
                />
                <path d="M32 51h31M32 59h20" stroke="#141414" strokeWidth="3" />
              </g>
              <g className="report report-left">
                <rect
                  x="24"
                  y="112"
                  width="51"
                  height="27"
                  rx="10"
                  fill="var(--pastel-blue)"
                />
                <path
                  d="M35 123h28M35 131h18"
                  stroke="#f4f1ea"
                  strokeWidth="3"
                />
              </g>
              <g className="report report-right">
                <rect
                  x="241"
                  y="77"
                  width="57"
                  height="30"
                  rx="10"
                  fill="var(--pastel-yellow)"
                />
                <path
                  d="M253 88h31M253 96h20"
                  stroke="#141414"
                  strokeWidth="3"
                />
              </g>
              <path
                className="shield-lock"
                d="M145 92V76a15 15 0 0 1 30 0v16"
                fill="none"
                stroke="#141414"
                strokeWidth="7"
              />
              <rect
                x="138"
                y="89"
                width="44"
                height="34"
                rx="6"
                fill="#141414"
              />
              <circle cx="160" cy="103" r="4" fill="#f4f1ea" />
              <path d="M160 104v9" stroke="#f4f1ea" strokeWidth="3" />
            </>
          )}
          {item.visual === "movies" && (
            <>
              <defs>
                <clipPath id={clipId}>
                  <rect x="14" y="20" width="292" height="109" rx="6" />
                </clipPath>
              </defs>
              <g clipPath={`url(#${clipId})`}>
                <g className="movie-strip">
                  {Array.from({ length: 8 }, (_, i) => (
                    <g key={i} transform={`translate(${16 + i * 72} 24)`}>
                      <rect
                        width="63"
                        height="100"
                        rx="3"
                        fill={
                          ["var(--pastel-blue)", "var(--pastel-red)", "var(--pastel-yellow)", "var(--pastel-green)"][i % 4]
                        }
                      />
                      <circle
                        cx="31"
                        cy="34"
                        r={12 + (i % 3) * 3}
                        fill="#141414"
                      />
                      <path
                        d="M5 88 26 50 58 88Z"
                        fill="#f4f1ea"
                        opacity=".7"
                      />
                      <path
                        d="M9 9h5m6 0h5m6 0h5m6 0h5"
                        stroke="#141414"
                        strokeWidth="4"
                      />
                    </g>
                  ))}
                </g>
              </g>
              {[0, 1, 2, 3, 4].map((i) => (
                <path
                  key={i}
                  className="movie-star"
                  transform={`translate(${99 + i * 25} 151)`}
                  d="m0-10 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z"
                  fill="var(--pastel-yellow)"
                />
              ))}
            </>
          )}
          {item.visual === "award" && (
            <>
              <defs>
                <clipPath id={clipId}>
                  <circle cx="160" cy="78" r="55" />
                </clipPath>
              </defs>
              <g className="award-ribbons">
                <path d="m126 107-15 53 28-10 13 18 11-55" fill="var(--pastel-red)" />
                <path d="m158 113 10 55 15-18 26 10-15-53" fill="var(--pastel-blue)" />
              </g>
              <circle cx="160" cy="78" r="55" fill="var(--pastel-yellow)" />
              <circle
                className="award-outline"
                cx="160"
                cy="78"
                r="57"
                stroke="#f4f1ea"
                strokeWidth="3"
                fill="none"
                pathLength="1"
                strokeDasharray="1"
              />
              <circle
                cx="160"
                cy="78"
                r="46"
                stroke="#141414"
                strokeWidth="1.5"
                fill="none"
              />
              <text
                className="visual-count visual-big"
                style={rankNumber >= 1000 ? { fontSize: 30 } : undefined}
                x="160"
                y="84"
                textAnchor="middle"
              >
                {rankNumber || "✦"}
              </text>
              <text
                className="visual-label"
                x="160"
                y="108"
                textAnchor="middle"
              >
                {rankSuffix.trim()}
              </text>
              <g clipPath={`url(#${clipId})`}>
                <path
                  className="award-shine"
                  d="M0 0h26l-70 170h-26Z"
                  fill="white"
                  opacity=".55"
                />
              </g>
              {Array.from({ length: 12 }, (_, i) => (
                <rect
                  className="visual-confetti"
                  key={i}
                  x="158"
                  y="76"
                  width="5"
                  height="9"
                  rx="1"
                  fill={["var(--pastel-blue)", "var(--pastel-red)", "var(--pastel-yellow)", "var(--pastel-green)"][i % 4]}
                  style={{
                    "--burst-x": `${Math.cos((i * Math.PI) / 6) * 120}px`,
                    "--burst-y": `${Math.sin((i * Math.PI) / 6) * 76}px`,
                    "--burst-rotation": `${i * 47}deg`,
                  }}
                />
              ))}
            </>
          )}
        </svg>
      )}
    </div>
  );
}
