import { TOURS, getDirectionLabel } from "../data.js";
import { renderTourCard, scalePrice } from "../components/tourCard.js";

function filterTours({ direction, budget, travelers }) {
  let list = TOURS.slice();
  if (direction) list = list.filter((t) => t.directionId === direction);

  let broadened = false;
  if (budget) {
    const withinBudget = list.filter((t) => scalePrice(t.price, travelers) <= Number(budget));
    if (withinBudget.length > 0) {
      list = withinBudget;
    } else {
      broadened = true;
    }
  }
  return { list, broadened };
}

function sortTours(list, sortBy) {
  const sorted = list.slice();
  if (sortBy === "price") sorted.sort((a, b) => a.price - b.price);
  else if (sortBy === "discount") sorted.sort((a, b) => a.discountPercent - b.discountPercent);
  else sorted.sort((a, b) => b.score - a.score);
  return sorted;
}

export async function renderResultsPage(outlet, params, query) {
  const direction = query.direction || "";
  const travelers = Number(query.travelers) || 2;
  const budget = query.budget || "";
  let sortBy = "score";

  const { list, broadened } = filterTours({ direction, budget, travelers });
  const directionLabel = direction ? getDirectionLabel(direction) : "Все направления";

  outlet.innerHTML = `
    <section class="results-header">
      <div class="results-header__summary">
        <h1>${directionLabel}</h1>
        <p>${list.length} ${pluralizeTours(list.length)} · ${travelers} тур. ${budget ? `· бюджет до ${new Intl.NumberFormat("ru-RU").format(budget)} ₸` : ""}</p>
        ${broadened ? `<p class="notice">Точных совпадений по бюджету не нашли — показываем ближайшие варианты без ограничения по бюджету.</p>` : ""}
      </div>
      <div class="field field--sort">
        <label for="sortSelect">Сортировать</label>
        <select id="sortSelect">
          <option value="score">По рейтингу Vylet Score</option>
          <option value="price">По цене (сначала дешевле)</option>
          <option value="discount">По размеру скидки за неделю</option>
        </select>
      </div>
    </section>

    <section class="tour-list" id="tourList" aria-live="polite">
      ${list.length ? list.map((t) => renderTourCard(t, { travelers })).join("") : emptyState()}
    </section>

    <p class="back-link"><a href="#/">← Изменить параметры поиска</a></p>
  `;

  const sortSelect = outlet.querySelector("#sortSelect");
  const listEl = outlet.querySelector("#tourList");
  sortSelect.addEventListener("change", () => {
    sortBy = sortSelect.value;
    const sorted = sortTours(list, sortBy);
    listEl.innerHTML = sorted.length ? sorted.map((t) => renderTourCard(t, { travelers })).join("") : emptyState();
  });
}

function emptyState() {
  return `<div class="empty-state"><h2>Туров не нашлось</h2><p>Попробуйте изменить направление или бюджет.</p></div>`;
}

function pluralizeTours(n) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return "тур найден";
  if ([2, 3, 4].includes(mod10) && ![12, 13, 14].includes(mod100)) return "тура найдено";
  return "туров найдено";
}
