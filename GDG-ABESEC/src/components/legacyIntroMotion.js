import { gsap } from "gsap";

const radians = Math.PI / 180;
const orbitAt = 0.5;
const collapseAt = orbitAt + 2.1;
const collapseDuration = 1.25;
const collapseStagger = 0.05;
const lerp = gsap.utils.interpolate;

export function runLegacyIntro(stage, curtain, onComplete) {
  const tiles = [...stage.querySelectorAll(".legacy-tile")];
  const cards = tiles.map((element, index) => ({
    element,
    angle: (-90 + index * 360 / Math.min(10, tiles.length)) * radians,
    angleToWall: Number.parseFloat(element.style.getPropertyValue("--wall-angle")),
    tilt: Number.parseFloat(element.style.getPropertyValue("--wall-tilt")),
    depth: Number.parseFloat(element.style.getPropertyValue("--wall-depth")),
    targetScale: Number.parseFloat(element.style.getPropertyValue("--wall-scale")),
    targetOpacity: Number.parseFloat(element.style.getPropertyValue("--wall-opacity")),
    fade: 0,
    scale: 0.01,
    collapse: 0,
  }));
  const mark = stage.querySelector(".legacy-opening-mark");
  const counter = stage.querySelector(".legacy-opening-counter");
  const burstAt = collapseAt + collapseDuration + 12 * collapseStagger + 0.2;
  const dockAt = burstAt + 1.42;
  const burst = { t: 0 };
  const dock = { t: 0 };
  const progress = { value: 1 };
  const circleWidth = Number.parseFloat(stage.style.getPropertyValue("--intro-circle-width"));
  const targetWidth = Number.parseFloat(stage.style.getPropertyValue("--intro-target-width"));
  const targetHeight = Number.parseFloat(stage.style.getPropertyValue("--intro-target-height"));

  function draw(time) {
    const orbitTime = Math.min(burstAt, Math.max(time, orbitAt));
    const ramp = Math.min(1, Math.max(0, orbitTime - orbitAt - 1.3));
    const extra = 6.3 * (ramp ** 3 / 3 + Math.max(0, orbitTime - orbitAt - 2.3));
    const angle = (orbitTime - orbitAt + extra) * 30 * radians;
    const overshoot = 1 + 0.1 * Math.sin(Math.PI * burst.t);
    stage.style.setProperty("--intro-dock", dock.t);
    stage.style.setProperty("--intro-burst", burst.t);
    stage.style.setProperty("--intro-width", `${lerp(circleWidth, targetWidth, burst.t)}px`);
    stage.style.setProperty("--intro-height", `${lerp(circleWidth * 9 / 16, targetHeight, burst.t)}px`);

    for (const [index, card] of cards.entries()) {
      const visibleInCircle = index < 10;
      const heading = card.angle + angle;
      const radius = visibleInCircle ? 0.34 * (1 - card.collapse) : 0;
      const x = Math.cos(heading) * radius * (1 - burst.t) * overshoot;
      const y = Math.sin(heading) * radius * (1 - burst.t) * overshoot;
      const scale = lerp(lerp(card.scale, 0.43, card.collapse), card.targetScale, burst.t);
      card.element.style.setProperty("--intro-x", x);
      card.element.style.setProperty("--intro-y", y);
      card.element.style.setProperty("--intro-scale", scale);
      card.element.style.setProperty("--intro-longitude", `${card.angleToWall * burst.t}deg`);
      card.element.style.setProperty("--intro-latitude", `${card.tilt * burst.t}deg`);
      card.element.style.setProperty("--intro-radius", `${card.depth * burst.t}px`);
      card.element.style.setProperty("--intro-opacity", lerp(card.fade, card.targetOpacity, burst.t));
    }
    counter.textContent = String(Math.round(progress.value)).padStart(3, "0");
  }

  draw(0);
  const sequence = gsap.timeline({ paused: true, onUpdate: () => draw(sequence.time()), onComplete });
  sequence
    .to(mark, { "--intro-mark-opacity": 1, "--intro-mark-y": "0px", duration: 0.6, ease: "power2.out" }, 0.2)
    .to(progress, { value: 100, duration: 1.3, ease: "none" }, orbitAt)
    .to(mark, { "--intro-mark-opacity": 0, "--intro-mark-y": "-9px", duration: 0.75, ease: "power2.inOut" }, collapseAt)
    .to(burst, { t: 1, duration: 1, ease: "power3.out" }, burstAt)
    .to(dock, { t: 1, duration: 0.9, ease: "power3.inOut" }, dockAt)
    .to(curtain, { opacity: 0, duration: 0.78, ease: "power2.inOut" }, dockAt + 0.12);

  cards.forEach((card, index) => {
    if (index >= 10) return;
    sequence
      .to(card, { fade: 1, duration: 1, ease: "power3.out" }, orbitAt + index * 0.1)
      .to(card, { scale: 0.52, duration: 1, ease: "back.out(1.7)" }, orbitAt + index * 0.1)
      .to(card, { collapse: 1, duration: collapseDuration, ease: "power2.inOut" }, collapseAt + index * collapseStagger);
  });

  sequence.play();
  return () => sequence.kill();
}
