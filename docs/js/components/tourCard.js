import { getDirectionLabel, formatPrice } from "../data.js";
import { renderScoreBadge, renderBestBadge } from "./scoreBadge.js";
import { renderSparkline } from "./sparkline.js";
import { BEST_TOUR_IDS } from "../data.js";

export function scalePrice(basePrice, travelers) {
  const factor = Math.max(travelers, 1) / 2;
  return Math.round((basePrice * factor) / 1000) * 1000;
}

export function renderTourCard(tour, { travelers = 2 } = {}) {
  const displayPrice = scalePrice(tour.price, travelers);
  const isBest = BEST_TOUR_IDS.has(tour.id);
  const discountLabel =
    tour.weekDelta < 0
      ? `<span class="discount-chip discount-chip--down">▼ ${Math.abs(tour.discountPercent)}% за неделю</span>`
      : tour.weekDelta > 0
      ? `<span class="discount-chip discount-chip--up">▲ ${Math.abs(tour.discountPercent)}% за неделю</span>`
      : "";

  return `
    <article class="tour-card" data-tour-id="${tour.id}">
      <a class="tour-card__link" href="#/tour/${tour.id}?travelers=${travelers}" aria-label="Открыть тур ${tour.hotel}">
        <div class="tour-card__main">
          <div class="tour-card__top">
            <span class="tour-card__direction">${getDirectionLabel(tour.directionId)}</span>
            ${isBest ? renderBestBadge() : ""}
          </div>
          <h3 class="tour-card__hotel">${tour.hotel} ${"★".repeat(tour.stars)}</h3>
          <ul class="tour-card__meta">
            <li>${tour.mealLabel}</li>
            <li>${tour.distanceToSea} м до моря</li>
            <li>${tour.nights} ночей</li>
            <li>${tour.operator}</li>
          </ul>
        </div>
        <div class="tour-card__side">
          ${renderScoreBadge(tour.score, "sm")}
          <div class="tour-card__price">
            <span class="tour-card__price-value">${formatPrice(displayPrice)}</span>
            <span class="tour-card__price-note">за ${travelers} тур.</span>
          </div>
          ${discountLabel}
          <div class="tour-card__sparkline">${renderSparkline(tour.priceHistory, { width: 120, height: 32 })}</div>
        </div>
      </a>
    </article>
  `;
}
