import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import LegacyCard from "./LegacyCard";
import LegacyLetters from "./LegacyLetters";

gsap.registerPlugin(ScrollTrigger);

export default function LegacyChapter({
  items,
  achievement = false,
  onPerson,
}) {
  const section = useRef(null);
  const track = useRef(null);
  const viewport = useRef(null);
  const counter = useRef(null);
  const progress = useRef(null);
  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    const update = (value) => {
      progress.current.style.transform = `scaleX(${value})`;
      counter.current.textContent = String(
        Math.min(items.length, 1 + Math.round(value * (items.length - 1))),
      ).padStart(2, "0");
    };
    media.add(
      "(min-width: 1000px) and (prefers-reduced-motion: no-preference)",
      () => {
        const travel = () =>
          Math.max(
            0,
            track.current.scrollWidth - viewport.current.clientWidth + 32,
          );
        const tween = gsap.to(track.current, {
          x: () => -travel(),
          ease: "none",
          scrollTrigger: {
            trigger: section.current,
            pin: true,
            start: "top top",
            end: () => `+=${travel() + window.innerHeight * 0.4}`,
            scrub: 0.35,
            invalidateOnRefresh: true,
            onUpdate: (self) => update(self.progress),
          },
        });
        const observer = new ResizeObserver(() => ScrollTrigger.refresh());
        observer.observe(viewport.current);
        return () => {
          observer.disconnect();
          tween.kill();
        };
      },
    );
    media.add("(max-width: 999px), (prefers-reduced-motion: reduce)", () => {
      const element = viewport.current;
      const onScroll = () =>
        update(
          element.scrollLeft /
            Math.max(1, element.scrollWidth - element.clientWidth),
        );
      element.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
      return () => element.removeEventListener("scroll", onScroll);
    });
    document.fonts.ready.then(() => ScrollTrigger.refresh());
    return () => media.revert();
  }, [items]);

  return (
    <section
      ref={section}
      className={`archive-chapter ${achievement ? "archive-wins" : "archive-projects"}`}
      aria-labelledby={achievement ? "wins-heading" : "projects-heading"}
    >
      <div className="archive-chapter-intro">
        <span className="archive-label">
          ({achievement ? "02" : "01"}){" "}
          {achievement ? "Achievements" : "Projects"}
        </span>
        <h2
          id={achievement ? "wins-heading" : "projects-heading"}
          aria-label={achievement ? "Things they won." : "Things they shipped."}
        >
          <LegacyLetters text="Things" /> <br />
          <LegacyLetters text="they" startIndex={6} /> <br />
          <em>
            <LegacyLetters
              text={achievement ? "won." : "shipped."}
              startIndex={10}
            />
          </em>
        </h2>
        <p className="archive-note">
          {achievement
            ? "a little well-earned bragging"
            : "from “what if” to “it's live”"}
          <span className="archive-hand-arrow" aria-hidden="true" />
        </p>
      </div>
      <div className="archive-track-area">
        <div
          ref={viewport}
          className="archive-track-viewport"
          tabIndex={0}
          aria-label={`${achievement ? "Achievements" : "Projects"}. Scroll to browse.`}
          data-lenis-prevent-touch
        >
          <div ref={track} className="archive-track">
            {items.map((item, index) => (
              <LegacyCard
                key={item.id}
                item={item}
                index={index}
                achievement={achievement}
                onPerson={onPerson}
              />
            ))}
          </div>
        </div>
        <div className="archive-track-progress">
          <span>
            <b ref={counter}>01</b> / {String(items.length).padStart(2, "0")}
          </span>
          <div>
            <i ref={progress} />
          </div>
          <span className="archive-swipe-label">Keep scrolling ↗</span>
        </div>
      </div>
    </section>
  );
}
