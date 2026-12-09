import Home from "../components/Home";
import About from "../components/About";
// import WhatWeOffer from "../components/WhatWeOffer";
import OrganisersAndActingGenerals from "../components/OrganiserAndActingGenerals";
import Footer from "../components/Footer";
import WhyJoinGDG from "../components/WhyJoinGDG";
import CursorTrail from "../components/ui/CursorTrail";
import AnimatedIconsSection from "../components/AnimatedIconsSection";

export default function HomePage() {
  return (
    <>
      <div className="w-full  overflow-x-hidden">
        <CursorTrail />
        <Home />
        <About />
        {/* <WhatWeOffer /> */}
        <OrganisersAndActingGenerals />
        <WhyJoinGDG />
        <AnimatedIconsSection />
        <Footer />
      </div>
    </>
  );
}
