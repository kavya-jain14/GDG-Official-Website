import { useEffect, useLayoutEffect, useRef } from "react";
import { runLegacyIntro } from "./legacyIntroMotion";

export default function LegacyIntro({ stageRef, opening, onStart, onFinish }) {
  const overlay = useRef(null);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let disposed = false;
    const start = () => { if (!disposed) onStart(); };
    const skip = () => { if (preference.matches) onFinish(); };
    const onKey = (event) => { if (event.key === "Escape") onFinish(); };
    const images = [...stageRef.current.querySelectorAll(".legacy-tile img")];
    Promise.all(images.map(async (img) => {
      try {
        await img.decode();
      } catch {
        img.src = "/logo.webp";
        await img.decode();
      }
    })).then(start);
    preference.addEventListener("change", skip);
    window.addEventListener("keydown", onKey);
    skip();
    return () => {
      disposed = true;
      preference.removeEventListener("change", skip);
      window.removeEventListener("keydown", onKey);
    };
  }, [onFinish, onStart, stageRef]);

  useLayoutEffect(() => {
    if (opening !== "playing") return;
    return runLegacyIntro(stageRef.current, overlay.current, onFinish);
  }, [opening, onFinish, stageRef]);

  return <div className="legacy-opening" ref={overlay} aria-hidden="true" />;
}
