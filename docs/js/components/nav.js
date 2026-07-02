export function renderNav(container) {
  container.innerHTML = `
    <header class="site-header">
      <div class="site-header__inner">
        <a class="logo" href="#/" aria-label="Vylet — на главную">
          <span class="logo__mark">✈</span> Vylet
        </a>
        <nav class="main-nav" aria-label="Основная навигация">
          <a href="#/" data-route="/">Поиск</a>
          <a href="#/ai" data-route="/ai">AI-консультант</a>
        </nav>
        <button class="nav-toggle" id="navToggle" aria-expanded="false" aria-controls="mainNavMobile" aria-label="Открыть меню">
          <span></span><span></span><span></span>
        </button>
      </div>
      <nav class="main-nav main-nav--mobile" id="mainNavMobile" aria-label="Мобильная навигация" hidden>
        <a href="#/" data-route="/">Поиск</a>
        <a href="#/ai" data-route="/ai">AI-консультант</a>
      </nav>
    </header>
  `;

  const toggle = container.querySelector("#navToggle");
  const mobileNav = container.querySelector("#mainNavMobile");
  toggle.addEventListener("click", () => {
    const isOpen = !mobileNav.hidden;
    mobileNav.hidden = isOpen;
    toggle.setAttribute("aria-expanded", String(!isOpen));
    toggle.classList.toggle("is-open", !isOpen);
  });
  mobileNav.addEventListener("click", (e) => {
    if (e.target.tagName === "A") {
      mobileNav.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
      toggle.classList.remove("is-open");
    }
  });

  function updateActive() {
    const current = (window.location.hash.slice(1) || "/").split("?")[0];
    container.querySelectorAll("[data-route]").forEach((link) => {
      const isTourRoute = current.startsWith("/tour/") && link.dataset.route === "/";
      const isResultsRoute = current === "/results" && link.dataset.route === "/";
      const active = link.dataset.route === current || isTourRoute || isResultsRoute;
      link.classList.toggle("is-active", active);
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }
  window.addEventListener("hashchange", updateActive);
  updateActive();
}
