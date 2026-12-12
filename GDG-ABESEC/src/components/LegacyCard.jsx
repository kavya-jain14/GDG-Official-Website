import { useState } from "react";
import { people } from "../data/legacy";
import LegacyVisual from "./LegacyVisual";

export function LegacyAvatar({ person, className = "" }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className={`archive-avatar ${className}`}>
      {person.photo && !failed ? (
        <img
          src={person.photo}
          alt=""
          loading="lazy"
          draggable={false}
          onDragStart={(event) => event.preventDefault()}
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
  const [hovered, setHovered] = useState(false);
  const contributors = item.contributorIds
    .map((id) => people.find((person) => person.id === id))
    .filter(Boolean);
  const title = achievement ? item.event : item.title;
  return (
    <article
      className={`archive-card archive-color-${index % 4} ${achievement ? "archive-award" : ""}`}
      data-cursor-label="VIEW"
      data-archive-card={item.id}
      id={`legacy-${item.id}`}
      tabIndex={-1}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <div className="archive-card-top">
        <span>{String(index + 1).padStart(2, "0")}</span>
        {(item.category || item.year) && (
          <span className="archive-chip">
            {achievement ? item.year : item.category}
          </span>
        )}
      </div>
      <LegacyVisual item={item} hovered={hovered} />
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
