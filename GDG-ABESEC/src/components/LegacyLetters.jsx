import { useEffect, useLayoutEffect, useRef } from "react";

const hotColors = ["blue", "red", "yellow", "green"];

export default function LegacyLetters({ text, startIndex = 0, heat = false }) {
  const root = useRef(null);
  useLayoutEffect(() => {
    if (!heat) return;
    const element = root.current;
    const context = document.createElement("canvas").getContext("2d");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const letters = [...element.querySelectorAll(".archive-letter")].map((node) => ({ node, inner: node.firstElementChild, value: 0, target: 0, box: null }));
    let frame;
    let last;
    let disposed = false;
    const measure = () => {
      letters.forEach((letter) => {
        const style = getComputedStyle(letter.node);
        const rect = letter.node.getBoundingClientRect();
        context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        const metrics = context.measureText(style.textTransform === "uppercase" ? letter.node.textContent.toUpperCase() : letter.node.textContent);
        const ascent = metrics.fontBoundingBoxAscent ?? metrics.actualBoundingBoxAscent;
        const descent = metrics.fontBoundingBoxDescent ?? metrics.actualBoundingBoxDescent;
        const baseline = rect.top + (rect.height - ascent - descent) / 2 + ascent;
        letter.box = { left: rect.left - metrics.actualBoundingBoxLeft - 6, right: rect.left + metrics.actualBoundingBoxRight + 6, top: baseline - metrics.actualBoundingBoxAscent - 6, bottom: baseline + metrics.actualBoundingBoxDescent + 6 };
      });
    };
    const animate = (now) => {
      frame = undefined;
      const dt = Math.min(64, now - (last ?? now - 16));
      last = now;
      let moving = false;
      letters.forEach((letter) => {
        const tau = letter.target > letter.value ? 90 : 320;
        letter.value += (letter.target - letter.value) * (1 - Math.exp(-dt / tau));
        letter.inner.style.setProperty("--heat", letter.value);
        letter.inner.style.transform = reduced.matches ? "none" : `scale(${1 + .12 * letter.value})`;
        moving ||= Math.abs(letter.target - letter.value) > .001;
      });
      if (moving) frame = requestAnimationFrame(animate);
    };
    const move = (event) => {
      // Input-time geometry includes any current entrance translation, without reads in rAF.
      measure();
      letters.forEach((letter) => {
        const b = letter.box;
        letter.target = event.clientX >= b.left && event.clientX <= b.right && event.clientY >= b.top && event.clientY <= b.bottom ? 1 : 0;
      });
      if (frame === undefined) { last = undefined; frame = requestAnimationFrame(animate); }
    };
    const leave = () => {
      letters.forEach((letter) => { letter.target = 0; });
      if (frame === undefined) frame = requestAnimationFrame(animate);
    };
    measure();
    document.fonts.ready.then(() => { if (!disposed) measure(); });
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", move, { passive: true });
    window.addEventListener("pointerup", leave);
    window.addEventListener("blur", leave);
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
      window.removeEventListener("pointerup", leave);
      window.removeEventListener("blur", leave);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [heat, text]);
  const touchTimers = useRef(new Map());
  useEffect(() => {
    const timers = touchTimers.current;
    return () => timers.forEach(clearTimeout);
  }, []);

  const cool = (letter) => {
    letter.classList.remove("is-hot");
  };
  const enter = (event) => {
    const letter = event.currentTarget;
    if (!letter || event.pointerType === "touch") return;
    clearTimeout(touchTimers.current.get(letter));
    letter.classList.add("is-hot");
  };
  const leave = (event) => {
    const letter = event.currentTarget;
    if (letter && event.pointerType !== "touch") cool(letter);
  };
  const tap = (event) => {
    const letter = event.currentTarget;
    if (!letter || event.pointerType !== "touch") return;
    clearTimeout(touchTimers.current.get(letter));
    letter.classList.add("is-hot");
    letter.classList.add("is-hot");
    touchTimers.current.set(
      letter,
      setTimeout(() => {
        cool(letter);
        touchTimers.current.delete(letter);
      }, 150),
    );
  };

  let index = startIndex;
  return (
    <span
      ref={root}
      data-heat={heat || undefined}
      aria-hidden="true"
    >
      {text.split(/(\s+)/).map((word, wordIndex) => {
        if (/^\s+$/.test(word)) return word;
        return (
          <span className="archive-word" key={wordIndex}>
            {[...word].map((letter, letterIndex) => (
              <span
                className="archive-letter"
                onPointerEnter={heat ? undefined : enter}
                onPointerLeave={heat ? undefined : leave}
                onPointerDown={heat ? undefined : tap}
                style={{
                  "--hot": `var(--archive-${hotColors[index++ % hotColors.length]})`,
                }}
                key={letterIndex}
              >
                {heat ? <span className="archive-letter-ink">{letter}</span> : letter}
              </span>
            ))}
          </span>
        );
      })}
    </span>
  );
}
