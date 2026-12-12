import { useCallback, useLayoutEffect, useState } from "react";
import gsap from "gsap";
import Footer from "../components/Footer";
import LegacyChapter from "../components/LegacyChapter";
import LegacyCrew from "../components/LegacyCrew";
import LegacyProfile from "../components/LegacyProfile";
import LegacyLoader from "../components/LegacyLoader";
import LegacyLetters from "../components/LegacyLetters";
import CursorTrail from "../components/ui/CursorTrail";
import { projects, achievements } from "../data/legacy";
import "../styles/Legacy.css";

export default function LegacyPage() {
  const [person, setPerson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [revealing, setRevealing] = useState(false);
  const beginReveal = useCallback(() => setRevealing(true), []);
  const finishLoading = useCallback(() => setLoading(false), []);
  useLayoutEffect(() => {
    if (!revealing || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const context = gsap.context(() => {
      gsap.fromTo(".gdg-site-header", { opacity: 0 }, { opacity: 1, duration: .65, clearProps: "opacity" });
      gsap.fromTo(".archive-hero-top, .archive-hero .archive-letter, .archive-hero-bottom, .archive-ribbon", {
        opacity: 0, y: 24,
      }, { opacity: 1, y: 0, duration: .65, stagger: .04, ease: "power3.out", clearProps: "opacity,transform" });
    });
    return () => context.revert();
  }, [revealing]);
  const openPerson = useCallback(
    (member, rect) => setPerson({ person: member, rect }),
    [],
  );
  const revealWork = useCallback(
    (id) =>
      window.dispatchEvent(
        new CustomEvent("legacy:reveal", { detail: { id } }),
      ),
    [],
  );
  const [spotlight, setSpotlight] = useState(null);
  const close = useCallback(() => setPerson(null), []);
  const meetPerson = useCallback((id) => {
    setPerson(null);
    requestAnimationFrame(() => {
      const crew = document.getElementById("legacy-crew");
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      if (window.__lenis)
        window.__lenis.scrollTo(crew, { offset: -100, immediate: reduced });
      else crew.scrollIntoView({ behavior: reduced ? "instant" : "smooth" });
      setSpotlight({ id, time: Date.now() });
    });
  }, []);

  return (
    <div className="legacy-page" data-loading={loading && !revealing}>
      <CursorTrail legacy />
      {loading && <LegacyLoader onComplete={finishLoading} onReveal={beginReveal} />}
      <main>
        <div className="archive-landing">
        <section className="archive-hero" aria-labelledby="legacy-heading">
          <div className="archive-hero-top">
            <span className="archive-label">GDG ABESEC / The archive</span>
          </div>
          <h1 id="legacy-heading" aria-label="Legacy">
            <LegacyLetters text="Legacy" heat />
            <span className="archive-hero-mark" aria-hidden="true">
              ✦
            </span>
          </h1>
          <div className="archive-hero-bottom">
            <p>Projects and achievements from previous GDG ABESEC teams.</p>
            <a className="archive-note" href="#legacy-projects">
              keep scrolling{" "}
              <span className="archive-hand-arrow" aria-hidden="true" />
            </a>
          </div>
        </section>
        <div className="archive-ribbon" aria-label="Build. Ship. Win. Repeat.">
          <div aria-hidden="true">
            {Array.from({ length: 4 }, (_, i) => (
              <span key={i}>
                Build <i>✦</i> Ship <i>✦</i> Win <i>✦</i> Repeat <i>✦</i>&nbsp;
              </span>
            ))}
          </div>
        </div>
        </div>
        <div id="legacy-projects">
          <LegacyChapter items={projects} onPerson={meetPerson} />
        </div>
        <LegacyChapter items={achievements} achievement onPerson={meetPerson} />
        <LegacyCrew onOpen={openPerson} spotlight={spotlight} />
      </main>
      <div className="archive-footer">
        <Footer />
      </div>
      {person && (
        <LegacyProfile
          selection={person}
          onClose={close}
          onReveal={revealWork}
        />
      )}
    </div>
  );
}
