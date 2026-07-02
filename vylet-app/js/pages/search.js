import { DIRECTIONS } from "../data.js";
import { navigate } from "../router.js";

export async function renderSearchPage(outlet) {
  outlet.innerHTML = `
    <section class="hero">
      <div class="hero__inner">
        <h1>Один поиск — все туры сразу</h1>
        <p class="hero__lead">
          Vylet сравнивает предложения нескольких туроператоров, честно объясняет рейтинг
          каждого тура и сам следит за ценой, пока вы думаете.
        </p>
      </div>
    </section>

    <section class="search-panel" aria-label="Поиск туров">
      <form id="searchForm" class="search-form" novalidate>
        <div class="field">
          <label for="direction">Направление</label>
          <select id="direction" name="direction">
            <option value="">Любое направление</option>
            ${DIRECTIONS.map((d) => `<option value="${d.id}">${d.label}</option>`).join("")}
          </select>
        </div>

        <div class="field">
          <label for="checkin">Дата вылета</label>
          <input type="date" id="checkin" name="checkin" />
        </div>

        <div class="field">
          <label for="nights">Ночей</label>
          <select id="nights" name="nights">
            <option value="5">5</option>
            <option value="7" selected>7</option>
            <option value="8">8</option>
            <option value="10">10</option>
            <option value="14">14</option>
          </select>
        </div>

        <div class="field">
          <label for="travelers">Туристов</label>
          <input type="number" id="travelers" name="travelers" min="1" max="8" value="2" />
        </div>

        <div class="field field--budget">
          <label for="budget">Бюджет, ₸ (макс.)</label>
          <input type="number" id="budget" name="budget" min="0" step="10000" placeholder="Например, 700000" />
        </div>

        <button type="submit" class="btn btn--primary search-form__submit">Найти туры</button>
      </form>
      <p class="search-hint">
        Не знаете, куда хотите? Попробуйте <a href="#/ai">AI-консультанта</a> — опишите пожелания свободным текстом.
      </p>
    </section>

    <section class="value-props">
      <div class="value-card">
        <h3>Прозрачный рейтинг</h3>
        <p>Каждый тур получает Vylet Score 0–100 с понятным объяснением, из чего он складывается.</p>
      </div>
      <div class="value-card">
        <h3>История и прогноз цены</h3>
        <p>Видно, как менялась цена, и с какой вероятностью она снизится или вырастет дальше.</p>
      </div>
      <div class="value-card">
        <h3>Следим за ценой за вас</h3>
        <p>Подпишитесь на тур — сообщим, когда цена заметно упадёт.</p>
      </div>
    </section>
  `;

  const form = outlet.querySelector("#searchForm");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const query = {};
    for (const [key, value] of data.entries()) {
      if (value) query[key] = value;
    }
    navigate("/results", query);
  });
}
