import { registerRoute, startRouter } from "./router.js";
import { renderNav } from "./components/nav.js";
import { renderSearchPage } from "./pages/search.js";
import { renderResultsPage } from "./pages/results.js";
import { renderTourDetailPage } from "./pages/tourDetail.js";
import { renderAiConsultantPage } from "./pages/aiConsultant.js";

const navRoot = document.getElementById("navRoot");
const outlet = document.getElementById("outlet");

renderNav(navRoot);

registerRoute("/", renderSearchPage);
registerRoute("/results", renderResultsPage);
registerRoute("/tour/:id", renderTourDetailPage);
registerRoute("/ai", renderAiConsultantPage);

startRouter(outlet);
