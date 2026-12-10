import { useEffect, useRef, useState } from "react";
import { people } from "../data/legacy";

export function LegacyAvatar({ person, className = "" }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className={`archive-avatar ${className}`}>
      {person.photo && !failed ? (
        <img
          src={person.photo}
          alt=""
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        <span>
          {person.name
            .split(" ")
            .map((word) => word[0])
            .slice(0, 2)
            .join("")}
        </span>
      )}
    </span>
  );
}

export default function LegacyCard({
  item,
  index = 0,
  achievement = false,
  onPerson,
}) {
  const swing = useRef(null);
  useEffect(() => () => swing.current?.cancel(), []);
  const onEnter = (event) => {
    if (
      event.pointerType === "touch" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const card = event.currentTarget;
    const rect = card.getBoundingClientRect();
    const direction = event.clientX < rect.left + rect.width / 2 ? 1 : -1;
    swing.current?.cancel();
    swing.current = card.animate(
      [0, 4, -1.7, 0.6, -0.15, 0].map((angle) => ({
        transform: `rotate(${angle * direction}deg)`,
      })),
      { duration: 600, easing: "ease-out" },
    );
  };
  const contributors = item.contributorIds
    .map((id) => people.find((person) => person.id === id))
    .filter(Boolean);
  const title = achievement ? item.event : item.title;
  return (
    <article
      className={`archive-card archive-color-${index % 4} ${achievement ? "archive-award" : ""}`}
      data-cursor-label="VIEW"
      onPointerEnter={onEnter}
    >
      <div className="archive-card-top">
        <span>{String(index + 1).padStart(2, "0")}</span>
        {(item.category || item.year) && (
          <span className="archive-chip">
            {achievement ? item.year : item.category}
          </span>
        )}
      </div>
      {achievement ? (
        <div className="archive-medal">
          <span className="archive-medal-ribbon" aria-hidden="true" />
          {item.rank && <strong>{item.rank}</strong>}
        </div>
      ) : (
        item.image && (
          <div className="archive-preview">
            <img
              src={item.image}
              alt={`${title} preview`}
              loading="lazy"
              decoding="async"
            />
          </div>
        )
      )}
      <h3>{title}</h3>
      {(item.oneLiner || item.blurb) && (
        <p className="archive-card-description">
          {achievement ? item.blurb : item.oneLiner}
        </p>
      )}
      {item.tags?.length > 0 && (
        <ul className="archive-tags">
          {item.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      )}
      <div className="archive-card-bottom">
        <div className="archive-contributors">
          {contributors.map((person) => (
            <button
              key={person.id}
              type="button"
              onClick={() => onPerson(person.id)}
              title={`Meet ${person.name}`}
              aria-label={`Meet ${person.name}`}
            >
              <LegacyAvatar person={person} />
              <span>{person.name.split(" ")[0]}</span>
            </button>
          ))}
        </div>
        {item.link && (
          <a
            className="archive-project-link"
            href={item.link}
            target="_blank"
            rel="noreferrer"
            aria-label={`Open ${title}`}
          >
            <span aria-hidden="true" />
          </a>
        )}
      </div>
    </article>
  );
}
