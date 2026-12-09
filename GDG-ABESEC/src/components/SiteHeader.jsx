import { useEffect, useState } from "react";
import Navbar from "./ui/Navbar";
import logo from "/logo.webp";

export default function SiteHeader() {
  // 1. Branding Visibility State (Visible ONLY when scroll < windowHeight)
  const [showBrandText, setShowBrandText] = useState(true);

  // 2. Navbar Visibility State (Hide on Down, Show on Up)
  const [isNavbarVisible, setIsNavbarVisible] = useState(true);

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const onScroll = () => {
      const currentScrollY = window.scrollY;
      const windowHeight = window.innerHeight;

      // Logic A: Branding Text (100vh check)
      setShowBrandText(currentScrollY < windowHeight);

      // Logic B: Navbar Smart Scroll (Hide Down / Show Up)
      if (currentScrollY < lastScrollY || currentScrollY < 10) {
        setIsNavbarVisible(true);
      } else if (currentScrollY > lastScrollY && currentScrollY > 10) {
        setIsNavbarVisible(false);
      }

      lastScrollY = currentScrollY;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Shared class for Navbar Animation
  const navAnimationClass = `transition-transform duration-300 ease-in-out ${
    isNavbarVisible ? "translate-y-0" : "-translate-y-[250%]"
  }`;

  return (
    <header className="gdg-site-header" aria-label="Site header">
      {/* ================= BRANDING ================= */}
      {/* On mobile the whole brand block fades out after the hero so it never covers cards */}
      <div
        className={`fixed top-4 left-(--gdg-gutter) sm:top-5 lg:top-8 z-[105] flex max-w-[calc(100vw-6rem)] flex-col gap-1 sm:gap-1.5 lg:gap-2 pointer-events-none transition-opacity duration-500 ${
          !showBrandText ? "max-md:opacity-0 max-md:invisible" : "opacity-100"
        }`}
      >
        <div className="flex items-center gap-2 pointer-events-auto">
          <img
            src={logo}
            className="h-8 w-10 shrink-0 object-contain sm:h-9 sm:w-12 md:h-10 md:w-14 lg:h-12 lg:w-[4.25rem] xl:h-14 xl:w-20"
            alt="gdgLogo"
          />

          {/* Google Text */}
          <div
            className={`flex items-center gap-0.5 font-bold text-lg sm:text-xl md:text-2xl lg:text-3xl
      transition-all duration-500 ease-out
      ${!showBrandText ? "opacity-0 -translate-x-4" : "opacity-100 translate-x-0"}`}
          >
            <span className="text-blue-500">G</span>
            <span className="text-red-500">o</span>
            <span className="text-yellow-300">o</span>
            <span className="text-green-500">g</span>
            <span className="text-blue-500">l</span>
            <span className="text-red-500">e</span>
          </div>
        </div>

        {/* Developer Groups */}
        <div
          className={`text-white text-xs sm:text-sm lg:text-base tracking-wide ml-0.5
    transition-all duration-500 ease-out
    ${!showBrandText ? "opacity-0 -translate-y-2" : "opacity-100 translate-y-0"}`}
        >
          Developer Groups
        </div>
      </div>
      {/* ================= NAVBAR ================= */}
      {/* Moved outside the hero section for better fixed positioning behavior */}
      <Navbar className={navAnimationClass} />
    </header>
  );
}
