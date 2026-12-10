import { useEffect, useRef } from "react";

const hotColors = ["blue", "red", "yellow", "green"];

export default function LegacyLetters({ text, startIndex = 0 }) {
  const touchTimers = useRef(new Map());
  useEffect(() => {
    const timers = touchTimers.current;
    return () => timers.forEach(clearTimeout);
  }, []);

  const cool = (letter) => {
    letter.classList.remove("is-hot");
    letter.classList.add("is-cooling");
  };
  const enter = (event) => {
    const letter = event.target.closest(".archive-letter");
    if (!letter || event.pointerType === "touch") return;
    clearTimeout(touchTimers.current.get(letter));
    letter.classList.remove("is-cooling");
  };
  const leave = (event) => {
    const letter = event.target.closest(".archive-letter");
    if (letter && event.pointerType !== "touch") cool(letter);
  };
  const tap = (event) => {
    const letter = event.target.closest(".archive-letter");
    if (!letter || event.pointerType !== "touch") return;
    clearTimeout(touchTimers.current.get(letter));
    letter.classList.remove("is-cooling");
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
      aria-hidden="true"
      onPointerOver={enter}
      onPointerOut={leave}
      onPointerDown={tap}
    >
      {text.split(/(\s+)/).map((word, wordIndex) => {
        if (/^\s+$/.test(word)) return word;
        return (
          <span className="archive-word" key={wordIndex}>
            {[...word].map((letter, letterIndex) => (
              <span
                className="archive-letter"
                style={{
                  "--hot": `var(--archive-${hotColors[index++ % hotColors.length]})`,
                }}
                key={letterIndex}
              >
                {letter}
              </span>
            ))}
          </span>
        );
      })}
    </span>
  );
}
