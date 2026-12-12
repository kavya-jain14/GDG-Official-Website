import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { gsap } from "gsap";
import { people, projects, achievements } from "../data/legacy";
import { LegacyAvatar } from "./LegacyCard";

export default function LegacyProfile({ selection, onClose, onReveal }) {
  const [index, setIndex] = useState(() => people.indexOf(selection.person));
  const panel = useRef(null);
  const backdrop = useRef(null);
  const content = useRef(null);
  const animation = useRef(null);
  const closing = useRef(false);
  const direction = useRef(0);
  const person = people[index];
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const close = useCallback(
    (afterClose) => {
      if (closing.current) return;
      closing.current = true;
      animation.current?.kill();
      const target = panel.current.getBoundingClientRect();
      const badge = document.querySelector(
        `[data-person="${people[index].id}"]`,
      );
      const source = badge?.getBoundingClientRect() ?? selection.rect;
      const visible =
        source && source.bottom > 0 && source.top < window.innerHeight;
      animation.current = gsap.timeline({
        onComplete: () => {
          onClose();
          if (typeof afterClose === "function")
            requestAnimationFrame(afterClose);
        },
      });
      animation.current.to(backdrop.current, { opacity: 0, duration: 0.3 }, 0);
      animation.current.to(
        panel.current,
        {
          x:
            visible && !reduced
              ? source.left + source.width / 2 - target.left - target.width / 2
              : 0,
          y:
            visible && !reduced
              ? source.top + source.height / 2 - target.top - target.height / 2
              : 20,
          scaleX: visible && !reduced ? source.width / target.width : 0.98,
          scaleY: visible && !reduced ? source.height / target.height : 0.98,
          opacity: 0,
          duration: reduced ? 0.2 : 0.4,
          ease: "power3.inOut",
        },
        0,
      );
    },
    [index, onClose, reduced, selection.rect],
  );

  const navigate = useCallback((step) => {
    if (closing.current) return;
    direction.current = step;
    setIndex((value) => (value + step + people.length) % people.length);
  }, []);

  useLayoutEffect(() => {
    const target = panel.current.getBoundingClientRect();
    const source = selection.rect ?? target;
    animation.current = gsap.timeline();
    animation.current.fromTo(
      backdrop.current,
      { opacity: 0 },
      { opacity: 1, duration: 0.3 },
      0,
    );
    animation.current.fromTo(
      panel.current,
      {
        x: reduced
          ? 0
          : source.left + source.width / 2 - target.left - target.width / 2,
        y: reduced
          ? 0
          : source.top + source.height / 2 - target.top - target.height / 2,
        scaleX: reduced ? 1 : source.width / target.width,
        scaleY: reduced ? 1 : source.height / target.height,
        opacity: 0,
      },
      {
        x: 0,
        y: 0,
        scaleX: 1,
        scaleY: 1,
        opacity: 1,
        duration: reduced ? 0.2 : 0.45,
        ease: "back.out(1.15)",
      },
      0,
    );
    return () => animation.current?.kill();
  }, [reduced, selection.rect]);

  useLayoutEffect(() => {
    if (!direction.current) return;
    panel.current.scrollTop = 0;
    const tween = gsap.fromTo(
      content.current,
      { x: reduced ? 0 : direction.current * 28, opacity: 0 },
      { x: 0, opacity: 1, duration: reduced ? 0.15 : 0.3, ease: "power2.out" },
    );
    return () => tween.kill();
  }, [index, reduced]);

  useEffect(() => {
    const previousFocus = document.activeElement;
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
    panel.current.querySelector("button").focus({ preventScroll: true });
    return () => {
      background.forEach((element, i) => {
        element.inert = previousInert[i];
      });
      document.documentElement.style.overflow = previousOverflow;
      window.__lenis?.start();
      previousFocus?.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        navigate(-1);
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        navigate(1);
      }
      if (event.key !== "Tab") return;
      const focusable = [...panel.current.querySelectorAll("button, a[href]")];
      const first = focusable[0];
      const last = focusable.at(-1);
      if (!panel.current.contains(document.activeElement)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close, navigate]);

  const work = projects.filter((item) => person.projectIds.includes(item.id));
  const wins = achievements.filter((item) =>
    person.achievementIds.includes(item.id),
  );
  const workList = (items, label) =>
    items.length > 0 && (
      <section className="archive-profile-work">
        <h3>{label}</h3>
        <ol>
          {items.map((item, i) => (
            <li key={item.id}>
              <button onClick={() => close(() => onReveal(item.id))}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                <strong>{item.title ?? item.event}</strong>
                <span aria-hidden="true">↗</span>
              </button>
            </li>
          ))}
        </ol>
      </section>
    );

  return (
    <div className="archive-profile-layer" data-lenis-prevent>
      <div
        ref={backdrop}
        className="archive-profile-backdrop"
        onClick={() => close()}
      />
      <section
        ref={panel}
        className={`archive-profile archive-color-${index % 4}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="crew-person-name"
      >
        <button
          className="archive-profile-close"
          onClick={() => close()}
          aria-label="Close profile"
        >
          ×
        </button>
        <div className="archive-profile-content" ref={content}>
          <div className="archive-profile-identity">
            <span className="archive-label">GDG • LEGACY</span>
            <LegacyAvatar
              key={person.id}
              person={person}
              className="archive-profile-photo"
            />
            <div className="archive-badge-id">
              <span className="archive-barcode" aria-hidden="true">
                {Array.from({ length: 26 }, (_, i) => (
                  <i
                    key={i}
                    style={{ width: `${1 + ((i * 7 + index * 3) % 3)}px` }}
                  />
                ))}
              </span>
              <span>ID {String(index + 1).padStart(4, "0")}</span>
            </div>
          </div>
          <div className="archive-profile-details">
            {person.role && <span className="archive-chip">{person.role}</span>}
            <h2 id="crew-person-name">{person.name}</h2>
            {person.batch && (
              <p className="archive-profile-batch">Batch {person.batch}</p>
            )}
            {workList(work, "Worked on")}
            {workList(wins, "Achievements")}
            <div className="archive-person-links">
              {person.linkedin && (
                <a href={person.linkedin} target="_blank" rel="noreferrer">
                  LinkedIn ↗
                </a>
              )}
              {person.github && (
                <a href={person.github} target="_blank" rel="noreferrer">
                  GitHub ↗
                </a>
              )}
            </div>
          </div>
        </div>
        <footer className="archive-profile-navigation">
          <button onClick={() => navigate(-1)}>
            ←{" "}
            <span>
              {people[(index - 1 + people.length) % people.length].name}
            </span>
          </button>
          <span aria-live="polite">
            {String(index + 1).padStart(2, "0")} /{" "}
            {String(people.length).padStart(2, "0")}
          </span>
          <button onClick={() => navigate(1)}>
            <span>{people[(index + 1) % people.length].name}</span> →
          </button>
        </footer>
      </section>
    </div>
  );
}
