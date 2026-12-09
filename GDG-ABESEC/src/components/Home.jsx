import { HeroSection } from "./ui/HeroSection";

export default function Home() {
  return (
    <div className="relative overflow-hidden">
      <HeroSection />
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 h-20 bg-gradient-to-t from-black via-black/50 to-transparent" />
    </div>
  );
}
