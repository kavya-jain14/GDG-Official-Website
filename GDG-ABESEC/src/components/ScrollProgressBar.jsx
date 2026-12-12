import { useEffect, useRef } from "react";

export default function ScrollProgressBar() {
  const barRef = useRef(null);
  useEffect(() => {
    const bar = barRef.current;
    const root = document.documentElement;
    const update = () => {
      const scrollableHeight = root.scrollHeight - root.clientHeight;
      const progress = scrollableHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollableHeight)) : 0;
      bar.style.transform = `scaleX(${progress})`;
    };
    const content = new ResizeObserver(update);
    content.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();

    return () => {
      content.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div
      ref={barRef}
      aria-hidden="true"
      className="gdg-scroll-progress pointer-events-none fixed inset-x-0 top-0 z-[9999] h-1 origin-left bg-[#4285F4]"
      style={{ transform: "scaleX(0)" }}
    />
  );
}
