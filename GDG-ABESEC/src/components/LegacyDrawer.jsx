import { useEffect, useRef } from "react";
import { projects, achievements } from "../data/legacy";
import LegacyCard, { LegacyAvatar } from "./LegacyCard";

export default function LegacyDrawer({ person, onClose, onPerson }) {
  const drawer = useRef(null);
  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    window.__lenis?.stop();
    drawer.current.querySelector("button").focus();
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab") return;
      const focusable = [...drawer.current.querySelectorAll("button, a[href]")];
      const first = focusable[0];
      const last = focusable.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = previousOverflow;
      window.__lenis?.start();
      window.removeEventListener("keydown", onKey);
      previousFocus?.focus({ preventScroll: true });
    };
  }, [onClose]);
  const work = projects.filter((project) =>
    person.projectIds.includes(project.id),
  );
  const wins = achievements.filter((item) =>
    person.achievementIds.includes(item.id),
  );
  return (
    <div className="archive-drawer-backdrop" onClick={onClose}>
      <aside
        className="archive-drawer"
        ref={drawer}
        role="dialog"
        aria-modal="true"
        aria-labelledby="crew-person-name"
        data-lenis-prevent
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="archive-drawer-close"
          onClick={onClose}
          aria-label="Close profile"
        >
          ×
        </button>
        <span className="archive-label">From the crew</span>
        <LegacyAvatar person={person} className="archive-drawer-photo" />
        <h2 id="crew-person-name">{person.name}</h2>
        {(person.role || person.batch) && (
          <p className="archive-person-meta">
            {[person.role, person.batch].filter(Boolean).join(" · ")}
          </p>
        )}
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
        {work.length > 0 && (
          <section>
            <h3 className="archive-drawer-section-title">Projects</h3>
            {work.map((item) => (
              <LegacyCard
                key={item.id}
                item={item}
                index={projects.indexOf(item)}
                onPerson={onPerson}
              />
            ))}
          </section>
        )}
        {wins.length > 0 && (
          <section>
            <h3 className="archive-drawer-section-title">Achievements</h3>
            {wins.map((item) => (
              <LegacyCard
                key={item.id}
                item={item}
                index={achievements.indexOf(item)}
                achievement
                onPerson={onPerson}
              />
            ))}
          </section>
        )}
      </aside>
    </div>
  );
}
