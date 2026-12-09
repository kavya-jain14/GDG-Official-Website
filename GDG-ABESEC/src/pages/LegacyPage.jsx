import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import LegacyIntro from "../components/LegacyIntro";
import LegacyCarousel from "../components/LegacyCarousel";
import { AchievementsSection, ProjectsSection, ShowcaseTabs } from "./AchivementPage";
import Footer from "../components/Footer";
import { HeroGrid } from "../components/PageHero";
import { legacyBatches, legacyEntries } from "../data/showcase";
import "../styles/Legacy.css";

const heroCards = legacyEntries.map((entry) => ({
  ...entry,
  year: entry.batchYear || entry.achievement_date?.match(/20\d{2}/)?.[0] || "Year TBC",
  thumb: `/legacy-thumbs/${entry.image.split("/").pop()}`,
}));
const archivedProjects = legacyBatches.flatMap((batch) => batch.projects);
const archivedAchievements = legacyBatches.flatMap((batch) => batch.achievements);

export default function LegacyPage() {
  const [opening, setOpening] = useState(() => (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ? null : "loading"
  ));
  const stageRef = useRef(null);
  const closeRef = useRef(null);
  const [selected, setSelected] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("projects");

  const startIntro = useCallback(() => {
    setOpening((phase) => phase === "loading" ? "playing" : phase);
  }, []);

  const finishIntro = useCallback(() => setOpening(null), []);

  useEffect(() => {
    if (!selected) return;
    closeRef.current?.focus();
    const onKey = (event) => { if (event.key === "Escape") setSelected(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  function openEntry(entry) {
    setSelected(null);
    if (entry.type !== "events") setSelectedCategory(entry.type);
    requestAnimationFrame(() => document.getElementById("legacy-archive")?.scrollIntoView({ behavior: "smooth" }));
  }

  return (
    <div className="legacy-page">
      {opening && <LegacyIntro stageRef={stageRef} opening={opening} onStart={startIntro} onFinish={finishIntro} />}
      <div inert={Boolean(opening)}>
        <main>
        <section className="legacy-hero-frame" aria-labelledby="legacy-heading">
          <HeroGrid />
          <div className="gdg-container legacy-hero">
            <div className="legacy-hero-copy">
              <p className="gdg-hero-eyebrow">Previous teams</p>
              <h1 id="legacy-heading" className="gdg-page-title gdg-display-title">Legacy</h1>
              <p className="gdg-hero-summary">Projects and achievements from previous GDG ABESEC teams.</p>
            </div>
            <LegacyCarousel stageRef={stageRef} entries={heroCards} onOpen={setSelected} opening={opening} selected={selected} />
            <p className="legacy-hint">DRAG TO EXPLORE</p>
            <a className="legacy-scroll-cue" href="#legacy-archive">Explore archive <span aria-hidden="true">↓</span></a>
          </div>
        </section>
        {selected && (
          <div className="legacy-modal-backdrop" onClick={() => setSelected(null)}>
            <section className="legacy-overview" role="dialog" aria-modal="true" aria-labelledby="legacy-overview-title" onClick={(event) => event.stopPropagation()}>
              <button type="button" className="legacy-overview-close" ref={closeRef} onClick={() => setSelected(null)} aria-label="Close overview">×</button>
              <img src={selected.image || "/logo.webp"} alt="" />
              <div className="legacy-overview-copy">
                <span>{selected.year || selected.batchYear || "Year TBC"} · {selected.type === "projects" ? "Project" : selected.type === "events" ? "Event" : "Achievement"}</span>
                <h2 id="legacy-overview-title">{selected.title}</h2>
                <p>{selected.description || "Description pending."}</p>
                {selected.credit && <p className="legacy-overview-team">Featured member · {selected.credit}</p>}
                <div className="legacy-overview-links">
                  {selected.deployed_url && <a href={selected.deployed_url} target="_blank" rel="noreferrer">Live demo</a>}
                  {selected.github_url && <a href={selected.github_url} target="_blank" rel="noreferrer">GitHub</a>}
                  {selected.linkedin_url && <a href={selected.linkedin_url} target="_blank" rel="noreferrer">LinkedIn</a>}
                </div>
                {selected.type !== "events" && <a href="#legacy-archive" onClick={() => openEntry(selected)}>Explore gallery →</a>}
              </div>
            </section>
          </div>
        )}

        <section id="legacy-archive" className="gdg-section legacy-archive" aria-labelledby="legacy-archive-heading">
          <div className="gdg-container legacy-archive-header">
            <h2 id="legacy-archive-heading" className="gdg-page-title">Explore the archive</h2>
          </div>
          <ShowcaseTabs activeTab={selectedCategory} onChange={setSelectedCategory} />
          <AnimatePresence mode="wait">
            {selectedCategory === "projects"
              ? <ProjectsSection key="projects" projects={archivedProjects} />
              : <AchievementsSection key="achievements" achievements={archivedAchievements} />}
          </AnimatePresence>
        </section>
        </main>
        <Footer />
      </div>
    </div>
  );
}
