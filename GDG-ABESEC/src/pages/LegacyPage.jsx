import { useCallback, useEffect, useRef, useState } from "react";
import LegacyIntro from "../components/LegacyIntro";
import LegacyCarousel from "../components/LegacyCarousel";
import Footer from "../components/Footer";
import { HeroGrid } from "../components/PageHero";
import { legacyEntries } from "../data/showcase";
import "../styles/Legacy.css";

const heroCards = legacyEntries.flatMap((entry) => {
  const year = entry.batchYear || entry.achievement_date?.match(/20\d{2}/)?.[0] || null;
  return [
    { ...entry, year, thumb: `/legacy-thumbs/${entry.image.split("/").pop()}` },
    {
      ...entry, entryId: `${entry.entryId}-team`, title: `${entry.title} — Team`,
      image: entry.portrait, thumb: `/legacy-thumbs/${entry.portrait.split("/").pop()}`, year,
    },
  ];
});

export default function LegacyPage() {
  const [opening, setOpening] = useState(() => (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ? null : "loading"
  ));
  const [mode, setMode] = useState("hero");
  const [focusedCard, setFocusedCard] = useState(null);
  const stageRef = useRef(null);
  const closeRef = useRef(null);
  const [selected, setSelected] = useState(null);

  const startIntro = useCallback(() => {
    setOpening((phase) => phase === "loading" ? "playing" : phase);
  }, []);

  const finishIntro = useCallback(() => setOpening((phase) => (
    phase === "loading" || phase === "playing" ? "arriving" : phase
  )), []);
  const finishArrival = useCallback(() => setOpening(null), []);

  useEffect(() => {
    if (selected) closeRef.current?.focus();
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      if (selected) setSelected(null);
      else if (mode === "explore") setMode("hero");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, mode]);

  function explore(card) {
    setFocusedCard(card);
    setMode("explore");
  }

  function moveSelection(direction) {
    const index = heroCards.findIndex(({ entryId }) => entryId === selected.entryId);
    setSelected(heroCards[(index + direction + heroCards.length) % heroCards.length]);
  }

  return (
    <div className="legacy-page" data-mode={mode} data-phase={opening || "ready"}>
      {opening && <LegacyIntro stageRef={stageRef} opening={opening} onStart={startIntro} onFinish={finishIntro} />}
      <div inert={opening === "loading" || opening === "playing"}>
        <main>
        <section className="legacy-hero-frame" aria-labelledby="legacy-heading">
          <HeroGrid />
          <div className="gdg-container legacy-hero">
            <div className="legacy-hero-copy">
              <p className="gdg-hero-eyebrow">Previous teams</p>
              <h1 id="legacy-heading" className="gdg-page-title gdg-display-title">Legacy</h1>
              <p className="gdg-hero-summary">Projects and achievements from previous GDG ABESEC teams.</p>
            </div>
            <LegacyCarousel stageRef={stageRef} entries={heroCards} opening={opening} mode={mode}
              focusedCard={focusedCard} selected={selected} onExplore={explore}
              onBack={() => setMode("hero")} onOpen={setSelected} onArrive={finishArrival} />
            <p className="legacy-hint">DRAG TO EXPLORE</p>
            <button className="legacy-scroll-cue" type="button" onClick={() => explore(null)}>Explore archive <span aria-hidden="true">↓</span></button>
          </div>
        </section>
        {selected && (
          <div className="legacy-modal-backdrop" onClick={() => setSelected(null)}>
            <section className="legacy-overview" role="dialog" aria-modal="true" aria-labelledby="legacy-overview-title" onClick={(event) => event.stopPropagation()}>
              <button type="button" className="legacy-overview-close" ref={closeRef} onClick={() => setSelected(null)} aria-label="Close overview">×</button>
              <img src={selected.image || "/logo.webp"} alt="" />
              <div className="legacy-overview-copy">
                <span>{selected.year && `${selected.year} · `}{selected.type === "projects" ? "Project" : "Achievement"}</span>
                <h2 id="legacy-overview-title">{selected.title}</h2>
                <p>{selected.description || "Description pending."}</p>
                {selected.credit && <p className="legacy-overview-team">Featured member · {selected.credit}</p>}
                <div className="legacy-overview-controls">
                  <button type="button" onClick={() => moveSelection(-1)}>← Previous</button>
                  <button type="button" onClick={() => moveSelection(1)}>Next →</button>
                </div>
                <div className="legacy-overview-links">
                  {selected.deployed_url && <a href={selected.deployed_url} target="_blank" rel="noreferrer">Live demo</a>}
                  {selected.github_url && <a href={selected.github_url} target="_blank" rel="noreferrer">GitHub</a>}
                  {selected.linkedin_url && <a href={selected.linkedin_url} target="_blank" rel="noreferrer">LinkedIn</a>}
                </div>
              </div>
            </section>
          </div>
        )}
        </main>
        <Footer showBackToTop={false} />
      </div>
    </div>
  );
}
