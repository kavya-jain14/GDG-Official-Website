import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { currentAchievements, currentProjects } from "../data/showcase";
import { motion as Motion, AnimatePresence } from "framer-motion";
import {
  Github,
  Linkedin,
  ExternalLink,
  ArrowRight,
  Star,
  Calendar,
  Code2,
  X,
} from "lucide-react";
import PageHero from "../components/PageHero";
import CursorTrail from "../components/ui/CursorTrail";
import Footer from "../components/Footer";

// Safe date formatting: "12-01-2025" style strings can parse as Invalid Date
// on some browsers, so fall back to the raw string instead of showing "Invalid Date".
const formatDate = (value) => {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

// True only on devices with a real mouse/trackpad (no cursor trail on touch).
const useFinePointer = () => {
  const [fine, setFine] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setFine(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return fine;
};

const Showcase = () => {
  const [activeTab, setActiveTab] = useState("projects");
  const hasFinePointer = useFinePointer();

  return (
    <div className="min-h-screen bg-black text-white overflow-x-hidden">
      {hasFinePointer && <CursorTrail />}


      <PageHero
        eyebrow="Projects and achievements"
        title="Showcase"
        summary="Explore the work and milestones of the current GDG ABESEC team."
      >
        <Link
          to="/legacy"
          className="inline-flex min-h-11 items-center gap-1.5 border-b border-white/35 px-2 text-white transition-colors hover:border-white"
        >
          Explore Legacy <span aria-hidden="true">↗</span>
        </Link>
      </PageHero>

      <Motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="sticky top-0 z-[0] bg-black/80 backdrop-blur-xl border-b border-white/10"
      >
        <div className="gdg-container py-(--gdg-heading-gap)">
          <div className="grid w-full max-w-md grid-cols-2 gap-2 mx-auto">
            <button
              onClick={() => setActiveTab("projects")}
              className={`relative min-w-0 px-3 sm:px-10 py-3 sm:py-4 text-xs sm:text-base font-bold tracking-[0.08em] sm:tracking-wider transition-all duration-300 ${
                activeTab === "projects"
                  ? "text-black"
                  : "text-white hover:text-gray-300"
              }`}
            >
              {activeTab === "projects" && (
                <Motion.div
                  layoutId="activeTab"
                  className="absolute inset-0 bg-white"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              <span className="relative z-10">PROJECTS</span>
            </button>
            <button
              onClick={() => setActiveTab("achievements")}
              className={`relative min-w-0 px-3 sm:px-10 py-3 sm:py-4 text-xs sm:text-base font-bold tracking-[0.08em] sm:tracking-wider transition-all duration-300 ${
                activeTab === "achievements"
                  ? "text-black"
                  : "text-white hover:text-gray-300"
              }`}
            >
              {activeTab === "achievements" && (
                <Motion.div
                  layoutId="activeTab"
                  className="absolute inset-0 bg-white"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              <span className="relative z-10">ACHIEVEMENTS</span>
            </button>
          </div>
        </div>
      </Motion.div>

      <AnimatePresence mode="wait">
        {activeTab === "projects" ? (
          <ProjectsSection key="projects" projects={currentProjects} />
        ) : (
          <AchievementsSection
            key="achievements"
            achievements={currentAchievements}
          />
        )}
      </AnimatePresence>
      <Footer />
    </div>
  );
};

const ProjectsSection = ({ projects }) => {
  return (
    <Motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="gdg-section"
    >
      <div className="gdg-container grid gap-(--gdg-section-space)">
        {projects.map((project, index) => (
          <ProjectCard key={project.id} project={project} index={index} />
        ))}
      </div>
    </Motion.div>
  );
};

const ProjectCard = ({ project, index }) => {
  const cardRef = useRef(null);
  const [imageHovered, setImageHovered] = useState(false);
  const [isImageEnlarged, setIsImageEnlarged] = useState(false);

  return (
    <>
      <Motion.div
        ref={cardRef}
        initial={{ opacity: 0, y: 60 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.8, delay: index * 0.1 }}
      >
        <div className="grid items-start gap-(--gdg-content-gap) lg:grid-cols-2">
          {/* Mobile-only number row */}
          <div className="lg:hidden flex items-center gap-4">
            <span className="text-4xl sm:text-6xl font-black text-white/10">
              0{project.id}
            </span>
            <div className="flex-1 h-px bg-white/20"></div>
          </div>

          {/* TEXT (below the image on mobile) */}
          <div
            className={`min-w-0 flex flex-col justify-between order-2 ${
              index % 2 === 0 ? "lg:order-2" : "lg:order-1"
            }`}
          >
            <Motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
            >
              <div className="hidden lg:flex items-center gap-4 mb-6">
                <span className="text-6xl font-black text-white/10">
                  0{project.id}
                </span>
                <div className="flex-1 h-px bg-white/20"></div>
              </div>

              <h3 className="text-3xl sm:text-4xl md:text-5xl font-black mb-3 sm:mb-4 tracking-tight break-words">
                {project.title}
              </h3>

              <div className="flex items-center gap-3 mb-4 sm:mb-6">
                <img
                  src={project.owner_image}
                  alt={project.owner_name}
                  className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover object-top border-2 border-white/20 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-[10px] sm:text-xs font-semibold tracking-wider text-gray-500">
                    CREATED BY
                  </p>
                  <p className="text-base sm:text-lg font-bold truncate">
                    {project.owner_name}
                  </p>
                </div>
              </div>

              <p className="text-gray-400 text-sm sm:text-base leading-relaxed mb-6 sm:mb-8">
                {project.description}
              </p>

              <div className="mb-6 sm:mb-10">
                <p className="text-[10px] sm:text-xs font-semibold tracking-wider text-gray-500 mb-3 sm:mb-4">
                  TECH STACK
                </p>
                <div className="flex flex-wrap gap-2 sm:gap-3">
                  {project.tech_stack.map((tech, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1.5 sm:px-3 sm:py-2 bg-white text-black text-xs sm:text-sm font-semibold tracking-wide sm:tracking-wider"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-3 sm:gap-4">
                <Motion.a
                  href={project.deployed_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-3 bg-white/5 hover:bg-white/10 transition-all duration-300 group"
                  title="View Live Project"
                  aria-label="View live project"
                >
                  <ExternalLink className="w-5 h-5 text-white group-hover:text-white transition-colors" />
                </Motion.a>

                <Motion.a
                  href={project.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-3 bg-white/5 hover:bg-purple-600 transition-all duration-300 group"
                  title="View on GitHub"
                  aria-label="View on GitHub"
                >
                  <Github className="w-5 h-5 text-white" />
                </Motion.a>

                <Motion.a
                  href={project.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-3 bg-white/5 hover:bg-blue-600 transition-all duration-300 group"
                  title="View on LinkedIn"
                  aria-label="View on LinkedIn"
                >
                  <Linkedin className="w-5 h-5 text-white" />
                </Motion.a>
              </div>
            </Motion.div>
          </div>

          {/* IMAGE (first on mobile). Natural height below lg = no cropping.
              Fixed 450px crop only on desktop where the two-column layout needs it. */}
          <Motion.div
            className={`relative min-w-0 order-1 lg:h-[450px] ${
              index % 2 === 0 ? "lg:order-1" : "lg:order-2"
            }`}
          >
            <Motion.a
              href={project.deployed_url}
              target="_blank"
              rel="noopener noreferrer"
              className="relative block w-full lg:h-full overflow-hidden bg-zinc-900 group cursor-pointer"
              onMouseEnter={() => setImageHovered(true)}
              onMouseLeave={() => setImageHovered(false)}
            >
              <Motion.img
                src={project.thumbnail_url}
                alt={project.title}
                loading="lazy"
                decoding="async"
                className="block w-full h-auto lg:h-full object-cover object-center"
                animate={{ scale: imageHovered ? 1.05 : 1 }}
                transition={{ duration: 0.6 }}
              />

              <Motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: imageHovered ? 1 : 0 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0 bg-black/60 hidden lg:flex items-center justify-center pointer-events-none"
              >
                <Motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{
                    scale: imageHovered ? 1 : 0.8,
                    opacity: imageHovered ? 1 : 0,
                  }}
                  transition={{ duration: 0.3 }}
                  className="text-center"
                >
                  <ExternalLink className="w-10 h-10 mx-auto mb-1" />
                  <p className="text-sm font-semibold tracking-wider">
                    VIEW PROJECT
                  </p>
                </Motion.div>
              </Motion.div>
            </Motion.a>

            {/* Owner avatar (w-25/h-25 aren't real Tailwind classes, so sizes are explicit now) */}
            <Motion.div
              className="absolute top-2 left-2 sm:top-3 sm:left-3 w-14 h-14 sm:w-20 sm:h-20 lg:w-24 lg:h-24 overflow-hidden bg-zinc-900 border-2 sm:border-4 border-black rounded-full shadow-2xl cursor-pointer"
              whileHover={{ scale: 1.05, y: -5 }}
              transition={{ duration: 0.3 }}
              onClick={() => setIsImageEnlarged(true)}
            >
              <img
                src={project.owner_image}
                alt={project.owner_name}
                className="w-full h-full object-cover object-top"
              />
            </Motion.div>
          </Motion.div>
        </div>
      </Motion.div>

      <AnimatePresence>
        {isImageEnlarged && (
          <Motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4"
            onClick={() => setIsImageEnlarged(false)}
          >
            <Motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="absolute top-4 right-4 sm:top-8 sm:right-8 p-3 bg-white/10 hover:bg-white/20 rounded-full transition-colors z-10"
              onClick={() => setIsImageEnlarged(false)}
              aria-label="Close"
            >
              <X className="w-6 h-6" />
            </Motion.button>

            <Motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative w-full max-w-2xl rounded-lg overflow-hidden bg-zinc-900"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={project.owner_image}
                alt={project.owner_name}
                className="w-full h-auto max-h-[75vh] object-contain"
              />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-4 sm:p-6">
                <p className="text-xs font-semibold tracking-wider text-gray-400 mb-1">
                  CREATED BY
                </p>
                <p className="text-xl sm:text-2xl font-black">
                  {project.owner_name}
                </p>
              </div>
            </Motion.div>
          </Motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

const AchievementsSection = ({ achievements }) => {
  return (
    <Motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="gdg-section"
    >
      <div className="gdg-container">
        <div className="grid grid-cols-1 gap-(--gdg-content-gap) md:grid-cols-2">
          {achievements.map((achievement, index) => (
            <AchievementCard
              key={achievement.id}
              achievement={achievement}
              index={index}
            />
          ))}
        </div>
      </div>
    </Motion.div>
  );
};

const AchievementCard = ({ achievement, index }) => {
  const [imageHovered, setImageHovered] = useState(false);
  const [isImageEnlarged, setIsImageEnlarged] = useState(false);

  return (
    <>
      <Motion.div
        initial={{ opacity: 0, y: 60 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.7, delay: (index % 2) * 0.1 }}
        className="group min-w-0"
      >
        <div className="relative h-full bg-zinc-950 overflow-hidden flex flex-col">
          {/* Image: natural height on mobile (no cropping), fixed crop only from md up
              so the two-column grid rows stay even. */}
          <div className="relative overflow-hidden md:h-64">
            <div
              className="relative w-full md:h-full overflow-hidden cursor-pointer"
              onMouseEnter={() => setImageHovered(true)}
              onMouseLeave={() => setImageHovered(false)}
            >
              <Motion.img
                src={achievement.image_url}
                alt={achievement.title}
                loading="lazy"
                decoding="async"
                className="block w-full h-auto md:h-full object-cover object-center"
                animate={{ scale: imageHovered ? 1.1 : 1 }}
                transition={{ duration: 0.6 }}
              />

              <Motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: imageHovered ? 1 : 0 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0 bg-black/70 pointer-events-none"
              />
            </div>

            {/* Achiever image (click to enlarge) */}
            <Motion.div
              className="absolute top-2 left-2 sm:top-3 sm:left-3 w-14 h-14 sm:w-20 sm:h-20 md:w-24 md:h-24 overflow-hidden bg-zinc-900 border-2 sm:border-4 border-black rounded-full shadow-2xl cursor-pointer z-10"
              whileHover={{ scale: 1.05, y: -5 }}
              transition={{ duration: 0.3 }}
              onClick={() => setIsImageEnlarged(true)}
            >
              <img
                src={achievement.achiever_image}
                alt={achievement.achiever_name}
                className="w-full h-full object-cover object-top"
              />
            </Motion.div>
          </div>

          {/* Content */}
          <div className="p-5 sm:p-8 bg-zinc-950 flex-1 flex flex-col">
            <h3 className="text-xl sm:text-2xl font-black mb-2 tracking-tight break-words">
              {achievement.title}
            </h3>

            <p className="text-xs sm:text-sm font-semibold text-gray-500 mb-4 tracking-wider">
              {achievement.subtitle}
            </p>

            <div className="flex items-center gap-3 mb-4">
              <img
                src={achievement.achiever_image}
                alt={achievement.achiever_name}
                className="w-10 h-10 rounded-full object-cover object-top border-2 border-white/20 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-[10px] sm:text-xs font-semibold tracking-wider text-gray-500">
                  ACHIEVED BY
                </p>
                <p className="text-sm sm:text-base font-bold truncate">
                  {achievement.achiever_name}
                </p>
              </div>
            </div>

            <p
              className="text-gray-400 leading-relaxed mb-5 sm:mb-6"
              style={{ fontSize: "0.9rem", fontWeight: 300, lineHeight: 1.6 }}
            >
              {achievement.description}
            </p>

            <div className="flex items-center gap-3 mb-5 sm:mb-6 text-sm">
              <Calendar className="w-4 h-4 text-gray-500 shrink-0" />
              <span className="text-gray-400">
                {formatDate(achievement.achievement_date)}
              </span>
            </div>

            <div className="border-t border-white/10 pt-4 sm:pt-6 flex justify-end mt-auto">
              <div className="flex gap-3">
                <Motion.a
                  href={achievement.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-3 sm:p-2.5 bg-white/5 hover:bg-purple-600 transition-all duration-300"
                  aria-label="GitHub"
                >
                  <Github className="w-4 h-4" />
                </Motion.a>

                <Motion.a
                  href={achievement.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-3 sm:p-2.5 bg-white/5 hover:bg-blue-600 transition-all duration-300"
                  aria-label="LinkedIn"
                >
                  <Linkedin className="w-4 h-4" />
                </Motion.a>
              </div>
            </div>
          </div>
        </div>
      </Motion.div>

      {/* Enlarged Image Modal */}
      <AnimatePresence>
        {isImageEnlarged && (
          <Motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4"
            onClick={() => setIsImageEnlarged(false)}
          >
            <Motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="absolute top-4 right-4 sm:top-8 sm:right-8 p-3 bg-white/10 hover:bg-white/20 rounded-full z-10"
              onClick={() => setIsImageEnlarged(false)}
              aria-label="Close"
            >
              <X className="w-6 h-6" />
            </Motion.button>

            <Motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative w-full max-w-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={achievement.achiever_image}
                alt={achievement.achiever_name}
                className="w-full h-auto max-h-[75vh] object-contain"
              />

              <div className="absolute bottom-3 left-4 sm:bottom-4 sm:left-8 z-10">
                <p className="text-xs font-semibold tracking-wider text-gray-300">
                  ACHIEVED BY
                </p>
                <p className="text-xl sm:text-2xl font-black text-white drop-shadow-lg">
                  {achievement.achiever_name}
                </p>
              </div>
            </Motion.div>
          </Motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Showcase;
