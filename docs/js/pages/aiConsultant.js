import { TOURS, DIRECTIONS } from "../data.js";
import { renderTourCard } from "../components/tourCard.js";

const MONTHS = {
  "январ": 1, "феврал": 2, "март": 3, "апрел": 4, "ма": 5, "июн": 6,
  "июл": 7, "август": 8, "сентябр": 9, "октябр": 10, "ноябр": 11, "декабр": 12,
};

const SUGGESTIONS = [
  "Хочу тёплое море в ноябре, бюджет 900 000 на двоих",
  "Бюджетный отдых всё включено на четверых, до 600 000",
  "Люкс отель на Мальдивах, бюджет не важен",
  "Куда поехать в марте вдвоём с бюджетом 500 000?",
];

function parseQuery(text) {
  const lower = text.toLowerCase();

  let month = null;
  for (const [stem, num] of Object.entries(MONTHS)) {
    if (lower.includes(stem)) {
      month = num;
      break;
    }
  }

  let budget = null;
  const budgetMatch = lower.match(/(\d[\d\s]{2,})(?:\s?(?:тыс|000|к\b))?/g);
  if (budgetMatch) {
    const numbers = budgetMatch
      .map((m) => parseInt(m.replace(/\s/g, ""), 10))
      .filter((n) => n >= 100000 && n <= 5000000);
    if (numbers.length) budget = Math.max(...numbers);
  }

  let travelers = 2;
  if (/\bдвоих\b|\bвдвоем\b|\bвдвоём\b/.test(lower)) travelers = 2;
  else if (/\bтроих\b|\bвтроем\b|\bвтроём\b/.test(lower)) travelers = 3;
  else if (/\bчетверых\b|\bвчетвером\b/.test(lower)) travelers = 4;
  else if (/\bодному\b|\bодин\b|\bсоло\b/.test(lower)) travelers = 1;
  const explicitCount = lower.match(/(\d+)\s*(человек|туриста|туристов)/);
  if (explicitCount) travelers = parseInt(explicitCount[1], 10);

  const wantsBudgetFriendly = /бюджетн|дёшев|дешев|недорог/.test(lower);
  const wantsLuxury = /люкс|премиум|5\s?звёзд|5\s?звезд/.test(lower);
  const wantsAllInclusive = /всё включ|все включ/.test(lower);

  return { month, budget, travelers, wantsBudgetFriendly, wantsLuxury, wantsAllInclusive };
}

function monthName(num) {
  const names = ["", "январе", "феврале", "марте", "апреле", "мае", "июне", "июле", "августе", "сентябре", "октябре", "ноябре", "декабре"];
  return names[num] ?? "";
}

function buildRecommendation(parsed) {
  const { month, budget, travelers, wantsBudgetFriendly, wantsLuxury, wantsAllInclusive } = parsed;

  let matchingDirectionIds = DIRECTIONS.map((d) => d.id);
  let excludedDirections = [];
  if (month) {
    const matching = DIRECTIONS.filter((d) => d.warmMonths.includes(month));
    excludedDirections = DIRECTIONS.filter((d) => !d.warmMonths.includes(month));
    matchingDirectionIds = matching.map((d) => d.id);
  }

  let candidates = TOURS.filter((t) => matchingDirectionIds.includes(t.directionId));
  if (wantsAllInclusive) candidates = candidates.filter((t) => t.meal === "ai");
  if (wantsLuxury) candidates = candidates.filter((t) => t.stars >= 5);

  const scaledPriceOf = (t) => Math.round((t.price * (travelers / 2)) / 1000) * 1000;

  if (budget) {
    const withinBudget = candidates.filter((t) => scaledPriceOf(t) <= budget * 1.1);
    if (withinBudget.length) candidates = withinBudget;
  }

  const sortFn = wantsBudgetFriendly
    ? (a, b) => scaledPriceOf(a) - scaledPriceOf(b)
    : (a, b) => b.score - a.score;
  candidates = candidates.slice().sort(sortFn).slice(0, 3);

  if (!candidates.length) {
    candidates = TOURS.slice().sort((a, b) => b.score - a.score).slice(0, 3);
  }

  const parts = [];
  parts.push(
    `Нашёл ${candidates.length} ${candidates.length === 1 ? "вариант" : "варианта"}` +
      (month ? ` с тёплым морем в ${monthName(month)}` : "") +
      (budget ? `, ориентируясь на бюджет около ${new Intl.NumberFormat("ru-RU").format(budget)} ₸ на ${travelers} тур` : "") +
      "."
  );

  if (month && excludedDirections.length) {
    const examples = excludedDirections.slice(0, 2).map((d) => d.label).join("; ");
    parts.push(`Не рассматривал направления вроде ${examples} — в ${monthName(month)} там не пляжный сезон.`);
  }
  if (wantsLuxury) parts.push("Отобрал только отели 5★, раз важен премиальный уровень.");
  if (wantsBudgetFriendly) parts.push("Отсортировал по цене — от самых доступных.");
  if (wantsAllInclusive) parts.push("Оставил только варианты с «всё включено».");

  return { text: parts.join(" "), candidates, travelers };
}

export async function renderAiConsultantPage(outlet) {
  outlet.innerHTML = `
    <section class="ai-page">
      <header class="ai-page__header">
        <h1>AI-консультант</h1>
        <p>Опишите пожелания свободным текстом — направление, сезон, бюджет, тип отдыха. Подберём варианты и объясним выбор.</p>
      </header>

      <div class="ai-chat" id="aiChat" aria-live="polite">
        <div class="ai-message ai-message--assistant">
          <p>Здравствуйте! Расскажите, куда и когда хотите поехать, и какой у вас бюджет — подберу подходящие туры.</p>
        </div>
      </div>

      <div class="ai-suggestions">
        ${SUGGESTIONS.map((s) => `<button type="button" class="suggestion-chip">${s}</button>`).join("")}
      </div>

      <form id="aiForm" class="ai-form">
        <label for="aiInput" class="visually-hidden">Ваш запрос</label>
        <textarea id="aiInput" name="aiInput" rows="2" placeholder="Например: хочу тёплое море в ноябре, бюджет 900 000 на двоих"></textarea>
        <button type="submit" class="btn btn--primary">Спросить AI</button>
      </form>
      <p class="disclaimer">В MVP этот разбор запроса выполняет LLM. В прототипе используется упрощённый разбор ключевых слов для демонстрации UX.</p>
    </section>
  `;

  const chat = outlet.querySelector("#aiChat");
  const form = outlet.querySelector("#aiForm");
  const input = outlet.querySelector("#aiInput");

  function respond(text) {
    const userMsg = document.createElement("div");
    userMsg.className = "ai-message ai-message--user";
    userMsg.innerHTML = `<p></p>`;
    userMsg.querySelector("p").textContent = text;
    chat.appendChild(userMsg);

    const parsed = parseQuery(text);
    const { text: replyText, candidates, travelers } = buildRecommendation(parsed);

    const assistantMsg = document.createElement("div");
    assistantMsg.className = "ai-message ai-message--assistant";
    assistantMsg.innerHTML = `
      <p></p>
      <div class="ai-recommendations">
        ${candidates.map((t) => renderTourCard(t, { travelers })).join("")}
      </div>
    `;
    assistantMsg.querySelector("p").textContent = replyText;
    chat.appendChild(assistantMsg);

    chat.scrollTop = chat.scrollHeight;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    respond(text);
    input.value = "";
  });

  outlet.querySelectorAll(".suggestion-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      input.value = chip.textContent;
      respond(chip.textContent);
    });
  });
}
