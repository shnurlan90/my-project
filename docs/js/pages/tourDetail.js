import { getTourById, getDirectionLabel, formatPrice, BEST_TOUR_IDS } from "../data.js";
import { renderScoreBadge, renderBestBadge } from "../components/scoreBadge.js";
import { renderSparkline } from "../components/sparkline.js";
import { scalePrice } from "../components/tourCard.js";

const SUBSCRIPTIONS_KEY = "vylet:subscriptions";

function getSubscriptions() {
  try {
    return JSON.parse(localStorage.getItem(SUBSCRIPTIONS_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveSubscription(tourId, email) {
  const subs = getSubscriptions();
  subs[tourId] = { email, subscribedAt: new Date().toISOString() };
  localStorage.setItem(SUBSCRIPTIONS_KEY, JSON.stringify(subs));
}

export async function renderTourDetailPage(outlet, params, query) {
  const tour = getTourById(params.id);
  const travelers = Number(query.travelers) || 2;

  if (!tour) {
    outlet.innerHTML = `<div class="empty-state"><h2>Тур не найден</h2><a href="#/">На главную</a></div>`;
    return;
  }

  const displayPrice = scalePrice(tour.price, travelers);
  const isBest = BEST_TOUR_IDS.has(tour.id);
  const weekAgo = tour.priceHistory[Math.max(tour.priceHistory.length - 8, 0)];
  const probLabel = tour.probability.direction === "down" ? "снижения" : "роста";
  const existingSub = getSubscriptions()[tour.id];

  outlet.innerHTML = `
    <button class="back-btn" id="backBtn" type="button">← Назад к результатам</button>

    <article class="tour-detail">
      <header class="tour-detail__header">
        <div>
          <span class="tour-card__direction">${getDirectionLabel(tour.directionId)}</span>
          ${isBest ? renderBestBadge() : ""}
          <h1>${tour.hotel} ${"★".repeat(tour.stars)}</h1>
          <ul class="tour-card__meta">
            <li>${tour.mealLabel}</li>
            <li>${tour.distanceToSea} м до моря</li>
            <li>${tour.nights} ночей</li>
            <li>Оператор: ${tour.operator}</li>
          </ul>
        </div>
        <div class="tour-detail__price-block">
          ${renderScoreBadge(tour.score, "lg")}
          <div class="tour-card__price">
            <span class="tour-card__price-value">${formatPrice(displayPrice)}</span>
            <span class="tour-card__price-note">за ${travelers} тур., ${tour.nights} ноч.</span>
          </div>
          <a class="btn btn--primary" href="https://example.com/book/${tour.id}" target="_blank" rel="noopener noreferrer">Перейти к бронированию у партнёра</a>
          <p class="disclaimer">Цена актуальна на момент показа. Точную стоимость подтвердит партнёр при бронировании.</p>
        </div>
      </header>

      <section class="tour-detail__section">
        <details class="score-explain" open>
          <summary>Почему этот рейтинг — ${tour.score}/100?</summary>
          <ul>
            ${tour.scoreBreakdown.map((point) => `<li>${point}</li>`).join("")}
          </ul>
        </details>
      </section>

      <section class="tour-detail__section price-history">
        <h2>История цены</h2>
        <div class="price-history__chart">
          ${renderSparkline(tour.priceHistory, { width: 320, height: 80 })}
        </div>
        <p class="price-history__summary">
          Неделю назад — ${formatPrice(weekAgo.price)} → сегодня — ${formatPrice(tour.price)},
          <strong class="${tour.weekDelta <= 0 ? "text-success" : "text-danger"}">${tour.weekDelta <= 0 ? "▼" : "▲"} ${formatPrice(Math.abs(tour.weekDelta))}</strong>
        </p>

        <details class="price-history__details">
          <summary>Показать все точки за 14 дней</summary>
          <ul class="price-history__list">
            ${tour.priceHistory
              .map((point, i, arr) => {
                const prev = arr[i - 1];
                const delta = prev ? point.price - prev.price : 0;
                const deltaLabel = i === 0 ? "" : delta === 0 ? "без изменений" : `${delta > 0 ? "▲" : "▼"} ${formatPrice(Math.abs(delta))}`;
                return `<li><span>${point.date}</span><span>${formatPrice(point.price)}</span><span>${deltaLabel}</span></li>`;
              })
              .join("")}
          </ul>
        </details>

        <div class="probability-block probability-block--${tour.probability.direction}">
          <strong>${tour.probability.percent}% вероятность ${probLabel} цены</strong>
          <p>${tour.probability.reason}</p>
        </div>
      </section>

      <section class="tour-detail__section subscribe-block">
        <h2>Следить за ценой</h2>
        ${
          existingSub
            ? `<p class="subscribe-confirmed">✓ Вы отслеживаете этот тур. Сообщим на ${existingSub.email}, если цена заметно изменится.</p>`
            : `
          <p>Не хотите бронировать сейчас? Подпишитесь — пришлём уведомление, если цена заметно упадёт.</p>
          <form id="subscribeForm" class="subscribe-form">
            <label for="subscribeEmail">Email для уведомления</label>
            <input type="email" id="subscribeEmail" name="email" required placeholder="you@example.com" />
            <label class="consent-label">
              <input type="checkbox" id="subscribeConsent" required />
              Согласен получать уведомления об изменении цены на этот тур
            </label>
            <button type="submit" class="btn btn--secondary">Следить за ценой</button>
          </form>
        `
        }
      </section>
    </article>
  `;

  outlet.querySelector("#backBtn").addEventListener("click", () => {
    if (window.history.length > 1) window.history.back();
    else window.location.hash = "#/";
  });

  const form = outlet.querySelector("#subscribeForm");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = form.querySelector("#subscribeEmail").value;
      saveSubscription(tour.id, email);
      renderTourDetailPage(outlet, params, query);
    });
  }
}
