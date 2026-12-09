import { useEffect, useState, lazy, Suspense } from "react";
import EventHero from "../components/Eventhero";
import CursorTrail from "../components/ui/CursorTrail";

const Timeline = lazy(() => import("../components/Timeline"));
const DomeGallery = lazy(() => import("../components/ui/DomeGalery"));
const CircularGallery = lazy(() => import("../components/CircularGallery"));
const Footer = lazy(() => import("../components/Footer"));

const Loader = () => (
  <div className="flex items-center justify-center h-40 text-white">
    Loading...
  </div>
);

export default function HomePage() {
  function useIsDesktop() {
    const [isDesktop, setIsDesktop] = useState(
      () => window.matchMedia("(min-width: 768px)").matches
    );

    useEffect(() => {
      const mql = window.matchMedia("(min-width: 768px)");
      const handler = (e) => setIsDesktop(e.matches);

      mql.addEventListener("change", handler);
      return () => mql.removeEventListener("change", handler);
    }, []);

    return isDesktop;
  }

  const isDesktop = useIsDesktop();

  return (
    <div className="w-full overflow-x-hidden">
      <CursorTrail />
      <EventHero />

      <Suspense fallback={<Loader />}>
        <Timeline />
      </Suspense>

      <Suspense fallback={<Loader />}>
        {isDesktop ? (
          <div className="h-[clamp(27rem,84svh,50rem)]">
            <DomeGallery key="desktop" />
          </div>
        ) : (
          <div className="relative h-[clamp(20rem,65svh,34rem)] bg-black">
            <CircularGallery key="mobile" bend={0} />
          </div>
        )}
      </Suspense>

      <Suspense fallback={<Loader />}>
        <Footer />
      </Suspense>
    </div>
  );
}
