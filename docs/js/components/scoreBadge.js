export function scoreTier(score) {
  if (score >= 80) return "high";
  if (score >= 60) return "mid";
  return "low";
}

export function renderScoreBadge(score, size = "md") {
  const tier = scoreTier(score);
  return `
    <div class="score-badge score-badge--${tier} score-badge--${size}" title="Vylet Score: ${score} из 100">
      <span class="score-badge__value">${score}</span>
      <span class="score-badge__label">Vylet Score</span>
    </div>
  `;
}

export function renderBestBadge() {
  return `<span class="best-badge">★ Лучший выбор</span>`;
}
