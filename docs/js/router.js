// Простой hash-роутер без зависимостей.

const routes = [];

export function registerRoute(pattern, render) {
  // pattern: "/", "/results", "/tour/:id", "/ai"
  const paramNames = [];
  const regexStr = pattern.replace(/:[^/]+/g, (match) => {
    paramNames.push(match.slice(1));
    return "([^/]+)";
  });
  const regex = new RegExp(`^${regexStr}$`);
  routes.push({ regex, paramNames, render });
}

function parseHash() {
  const raw = window.location.hash.slice(1) || "/";
  const [path, queryStr] = raw.split("?");
  const query = Object.fromEntries(new URLSearchParams(queryStr ?? ""));
  return { path: path || "/", query };
}

export function navigate(path, query) {
  const qs = query ? "?" + new URLSearchParams(query).toString() : "";
  window.location.hash = path + qs;
}

export async function handleRoute(outlet) {
  const { path, query } = parseHash();
  for (const route of routes) {
    const match = path.match(route.regex);
    if (match) {
      const params = {};
      route.paramNames.forEach((name, i) => (params[name] = match[i + 1]));
      window.scrollTo({ top: 0, behavior: "instant" });
      await route.render(outlet, params, query);
      document.dispatchEvent(new CustomEvent("vylet:navigated", { detail: { path } }));
      return;
    }
  }
  outlet.innerHTML = `<div class="empty-state"><h2>Страница не найдена</h2><a href="#/">На главную</a></div>`;
}

export function startRouter(outlet) {
  window.addEventListener("hashchange", () => handleRoute(outlet));
  handleRoute(outlet);
}
