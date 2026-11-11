import { useState } from "react";

const gradients = [
  ["#6e2f35", "#241726"],
  ["#2a5a48", "#132430"],
  ["#4a3d82", "#1b1d3d"],
  ["#7d5a2a", "#2e1c1f"],
  ["#2d4c70", "#151f33"],
  ["#7a4630", "#2a1a30"]
];

function pickGradient(title) {
  let sum = 0;
  for (let i = 0; i < title.length; i++) {
    sum = sum + title.charCodeAt(i);
  }
  const colors = gradients[sum % gradients.length];
  return `linear-gradient(160deg, ${colors[0]}, ${colors[1]})`;
}

function Poster({ url, title, className }) {
  const [failed, setFailed] = useState(false);

  if (!url || failed) {
    return (
      <div className={`poster poster-fallback ${className || ""}`} style={{ background: pickGradient(title) }} role="img" aria-label={title}>
        <span>{title}</span>
      </div>
    );
  }

  return (
    <img
      className={`poster ${className || ""}`}
      src={url}
      alt={title}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

export default Poster;
