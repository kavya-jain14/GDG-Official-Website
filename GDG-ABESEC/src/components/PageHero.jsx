import { motion as Motion } from "framer-motion";

export function HeroGrid() {
  return (
    <div className="pointer-events-none absolute inset-0 opacity-10" aria-hidden="true">
      <div className="absolute top-1/4 left-0 h-px w-full bg-white" />
      <div className="absolute top-1/2 left-0 h-px w-full bg-white" />
      <div className="absolute top-3/4 left-0 h-px w-full bg-white" />
      <div className="absolute top-0 left-1/4 h-full w-px bg-white" />
      <div className="absolute top-0 left-1/2 h-full w-px bg-white" />
      <div className="absolute top-0 left-3/4 h-full w-px bg-white" />
    </div>
  );
}

export default function PageHero({ eyebrow, title, summary, children, action }) {
  return (
    <section className="gdg-hero relative flex items-center justify-center overflow-hidden bg-black" aria-labelledby="gdg-page-heading">
      <HeroGrid />
      <div className="gdg-container gdg-hero-copy relative z-10 text-center">
        <Motion.p
          className="gdg-hero-eyebrow"
          initial={{ y: 18, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.15 }}
        >
          {eyebrow}
        </Motion.p>
        <Motion.h1
          id="gdg-page-heading"
          className="gdg-page-title gdg-display-title"
          initial={{ y: -24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <Motion.span
            className="gdg-title-underline"
            initial={{ backgroundSize: "0% 3px" }}
            animate={{ backgroundSize: "100% 3px" }}
            transition={{ duration: 0.5, delay: 0.7, ease: "easeOut" }}
          >
            {title}
          </Motion.span>
        </Motion.h1>
        <Motion.p
          className="gdg-hero-summary"
          initial={{ y: 18, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.35 }}
        >
          {summary}
        </Motion.p>
        {action}
        <Motion.div
          className="gdg-hero-note flex flex-wrap items-center justify-center gap-x-4 gap-y-1"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.55 }}
        >
          <span>Scroll to explore</span>
          {children}
        </Motion.div>
      </div>
    </section>
  );
}
