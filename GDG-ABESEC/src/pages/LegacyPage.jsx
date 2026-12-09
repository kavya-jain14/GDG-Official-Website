import { useCallback, useEffect, useRef, useState } from "react";
import LegacyIntro from "../components/LegacyIntro";
import LegacyWallGallery from "../components/LegacyWallGallery";
import LegacyCarousel from "../components/LegacyCarousel";
import Footer from "../components/Footer";
import { HeroGrid } from "../components/PageHero";
import { legacyEntries } from "../data/showcase";
import "../styles/Legacy.css";

const projectCards = legacyEntries.filter((entry) => entry.type === "projects").map((entry) => ({
  ...entry,
  year: entry.batchYear || "Year TBC",
  thumb: `/legacy-thumbs/${entry.image.split("/").pop()}`,
}));
const eventSets = [
  { title: "Exora", year: "2026", description: "A showcase of student projects, demos, and ideas.", photos: ["exora1", "exora2", "exora3"] },
  { title: "MTG 2.0", year: "2025", description: "Talks and workshops across emerging technology.", photos: ["mtg1", "mtg2", "mtg3"] },
  { title: "Hackheaven 2.0", year: "2025", description: "A collaborative 24-hour coding marathon.", photos: ["hackheaven1", "hackheaven2", "hackheaven3"] },
  { title: "Tech Winter Break", year: "2024", description: "Community talks and developer connections.", photos: ["techwinter1", "techwinter2", "techwinter3"] },
];
const heroCards = [
  ...projectCards,
  ...eventSets.flatMap((event) => event.photos.map((photo) => ({
    entryId: photo,
    title: event.title,
    year: event.year,
    type: "events",
    description: event.description,
    image: `/${photo}.webp`,
    thumb: `/legacy-thumbs/${photo}.webp`,
  }))),
];
const categories = [
  { id: "projects", label: "Projects" },
  { id: "achievements", label: "Achievements" },
];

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

        <div className="legacy-archive-pin">
        <section id="legacy-archive" className="gdg-section legacy-archive" aria-labelledby="legacy-archive-heading">
          <div className="gdg-container legacy-archive-header">
            <h2 id="legacy-archive-heading" className="gdg-page-title">Explore the archive</h2>
            <div className="legacy-filters" role="group" aria-label="Legacy work type">
              {categories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  aria-pressed={selectedCategory === category.id}
                  onClick={() => setSelectedCategory(category.id)}
                >{category.label}</button>
              ))}
            </div>
          </div>
          <LegacyWallGallery entries={legacyEntries.filter((entry) => entry.type === selectedCategory)} onOpen={setSelected} selected={selected} />
        </section>
        </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}
