import { lazy, Suspense, useState } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";

import SmoothScroll from "./components/SmoothScroll";
import ScrollToHash from "./components/ScrollToHash";
import Loader from "./components/Loader";
import ScrollToTop from "./components/ScrollToTop";
import ScrollProgressBar from "./components/ScrollProgressBar";
import SiteHeader from "./components/SiteHeader";

const HomePage = lazy(() => import("./pages/HomePage"));
const EventsPage = lazy(() => import("./pages/EventsPage"));
const TeamPage = lazy(() => import("./pages/TeamPage"));
const AchivementPage = lazy(() => import("./pages/AchivementPage"));
const LegacyPage = lazy(() => import("./pages/LegacyPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));

function App() {
  const { pathname } = useLocation();
  const [loading, setLoading] = useState(() => pathname.replace(/\/$/, "") !== "/legacy");

  return (
    <>
      {loading && <Loader onFinish={() => setLoading(false)} />}

      {!loading && (
        <SmoothScroll>
          <ScrollToTop />
          <ScrollToHash />
          <ScrollProgressBar />
          <SiteHeader key={pathname} />

          <div className="App">
            <Suspense fallback={<div className="min-h-screen bg-(--gdg-background)" />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/events" element={<EventsPage />} />
                <Route path="/team" element={<TeamPage />} />
                <Route path="/achievements" element={<AchivementPage />} />
                <Route path="/legacy" element={<LegacyPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </div>
        </SmoothScroll>
      )}
    </>
  );
}

export default App;
