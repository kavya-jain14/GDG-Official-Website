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
    let centers = [];
    let travel = 0;
    let width = 0;
    let reveal;
    let disposed = false;
    const measure = () => {
      width = viewport.current.clientWidth;
      travel = Math.max(0, track.current.scrollWidth - width);
      centers = [...track.current.querySelectorAll("[data-archive-card]")].map(
        (card) => card.offsetLeft + card.offsetWidth / 2,
      );
    };
    const update = (offset) => {
      const center = offset + width / 2;
      let nearest = 0;
      centers.forEach((value, index) => {
        if (Math.abs(value - center) < Math.abs(centers[nearest] - center))
          nearest = index;
      });
      counter.current.textContent = String(nearest + 1).padStart(2, "0");
      progress.current.style.transform = `scaleX(${Math.min(1, Math.max(0, offset / (travel || 1)))})`;
    };
    const offsetFor = (id) => {
      const index = items.findIndex((item) => item.id === id);
      return Math.max(0, Math.min(travel, centers[index] - width / 2));
    };
    const focusCard = (id) =>
      track.current
        .querySelector(`[data-archive-card="${id}"]`)
        ?.focus({ preventScroll: true });
    media.add(
      "(min-width: 1000px) and (prefers-reduced-motion: no-preference)",
      () => {
        measure();
        const tween = gsap.to(track.current, {
          x: () => -travel,
          ease: "none",
          onUpdate: () => update(-Number(gsap.getProperty(track.current, "x"))),
          scrollTrigger: {
            trigger: section.current,
            pin: true,
            start: "top top",
            end: () => `+=${Math.max(1, travel)}`,
            scrub: 0.35,
            invalidateOnRefresh: true,
            onRefreshInit: measure,
          },
        });
        reveal = (id) => {
          const target = tween.scrollTrigger.start + offsetFor(id);
          if (window.__lenis)
            window.__lenis.scrollTo(target, {
              onComplete: () => focusCard(id),
            });
          else {
            window.scrollTo({ top: target, behavior: "smooth" });
            focusCard(id);
          }
        };
        return () => {
          reveal = undefined;
        };
      },
    );
    media.add("(max-width: 999px), (prefers-reduced-motion: reduce)", () => {
      const element = viewport.current;
      measure();
      const onScroll = () => update(element.scrollLeft);
      element.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
      reveal = (id) => {
        const reduced = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        const behavior = reduced ? "instant" : "smooth";
        element.scrollTo({ left: offsetFor(id), behavior });
        if (window.__lenis)
          window.__lenis.scrollTo(section.current, {
            offset: -100,
            immediate: reduced,
            onComplete: () => focusCard(id),
          });
        else {
          section.current.scrollIntoView({ behavior });
          focusCard(id);
        }
      };
      return () => {
        element.removeEventListener("scroll", onScroll);
        reveal = undefined;
      };
    });
    const onReveal = (event) => {
      if (items.some((item) => item.id === event.detail.id))
        reveal?.(event.detail.id);
    };
    const resize = new ResizeObserver(() => {
      measure();
      ScrollTrigger.refresh();
    });
    resize.observe(viewport.current);
    document.fonts.ready.then(() => {
      if (!disposed) ScrollTrigger.refresh();
    });
    window.addEventListener("legacy:reveal", onReveal);
    return () => {
      disposed = true;
      resize.disconnect();
      window.removeEventListener("legacy:reveal", onReveal);
      media.revert();
    };
  }, [items]);

  return (
    <section
      ref={section}
      className={`archive-chapter ${achievement ? "archive-wins" : "archive-projects"}`}
      aria-labelledby={achievement ? "wins-heading" : "projects-heading"}
    >
      <div
        ref={viewport}
        className="archive-track-viewport"
        tabIndex={0}
        aria-label={`${achievement ? "Achievements" : "Projects"}. Scroll to browse.`}
        data-lenis-prevent-touch
      >
        <div ref={track} className="archive-track">
          <div className="archive-chapter-intro">
            <span className="archive-label">
              ({achievement ? "02" : "01"}){" "}
              {achievement ? "Achievements" : "Projects"}
            </span>
            <h2
              id={achievement ? "wins-heading" : "projects-heading"}
              aria-label={
                achievement ? "Things they won." : "Things they shipped."
              }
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
              keep scrolling{" "}
              <span className="archive-hand-arrow" aria-hidden="true" />
            </p>
          </div>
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
    </section>
  );
}
