import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export default function ScrollToHash() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) return;

    const scrollToTarget = () => {
      const target = document.getElementById(hash.slice(1));
      if (!target) return false;
      if (window.__lenis) {
        window.__lenis.scrollTo(target, { offset: -20 });
      } else {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      return true;
    };

    const observer = new MutationObserver(() => {
      if (scrollToTarget()) observer.disconnect();
    });
    const timeout = window.setTimeout(() => {
      if (!scrollToTarget()) observer.observe(document.getElementById("root"), { childList: true, subtree: true });
    }, 150);

    return () => {
      clearTimeout(timeout);
      observer.disconnect();
    };
  }, [pathname, hash]);

  return null;
}
