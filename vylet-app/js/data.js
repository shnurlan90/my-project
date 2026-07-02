// Моковые данные Vylet: направления, туры, история цен.
// В реальном продукте приходят от партнёрских API туроператоров (F1) — здесь захардкожены для прототипа.

export const DIRECTIONS = [
  { id: "turkey-antalya", label: "Турция, Анталья", warmMonths: [5, 6, 7, 8, 9, 10] },
  { id: "turkey-kemer", label: "Турция, Кемер", warmMonths: [5, 6, 7, 8, 9, 10] },
  { id: "egypt-hurghada", label: "Египет, Хургада", warmMonths: [1, 2, 3, 4, 5, 9, 10, 11, 12] },
  { id: "egypt-sharm", label: "Египет, Шарм-эль-Шейх", warmMonths: [1, 2, 3, 4, 5, 9, 10, 11, 12] },
  { id: "uae-dubai", label: "ОАЭ, Дубай", warmMonths: [10, 11, 12, 1, 2, 3, 4] },
  { id: "thailand-phuket", label: "Таиланд, Пхукет", warmMonths: [11, 12, 1, 2, 3, 4] },
  { id: "vietnam-nhatrang", label: "Вьетнам, Нячанг", warmMonths: [1, 2, 3, 4, 5, 6, 7, 8] },
  { id: "maldives-male", label: "Мальдивы, Мале", warmMonths: [11, 12, 1, 2, 3, 4] },
];

const MEAL_LABELS = {
  ai: "Всё включено",
  hb: "Полупансион",
  bb: "Завтраки",
};

const OPERATORS = ["TezTour", "Anex Tour", "Coral Travel", "Pegas Touristik"];

// Детерминированный генератор истории цены за 14 дней с трендом.
// trend > 0 — цена в среднем росла, trend < 0 — снижалась.
function generatePriceHistory(currentPrice, trend, seed) {
  const days = 14;
  const points = [];
  let price = currentPrice - trend * days;
  for (let i = days; i >= 0; i--) {
    const noise = Math.sin(seed + i * 1.7) * currentPrice * 0.015;
    const date = new Date();
    date.setDate(date.getDate() - i);
    const value = Math.round((currentPrice - trend * i + noise) / 1000) * 1000;
    points.push({ date: date.toISOString().slice(0, 10), price: Math.max(value, Math.round(currentPrice * 0.7)) });
  }
  points[points.length - 1] = { ...points[points.length - 1], price: currentPrice };
  return points;
}

const RAW_TOURS = [
  {
    id: "t1",
    directionId: "turkey-antalya",
    hotel: "Rixos Premium Belek",
    stars: 5,
    meal: "ai",
    distanceToSea: 50,
    operator: "TezTour",
    nights: 7,
    price: 620000,
    trend: -1800,
    seed: 1,
    scoreBreakdown: [
      "Цена на 8% ниже средней по похожим турам в Анталье",
      "Отель 5* с рейтингом гостей 9.1/10",
      "50 м до моря — первая линия",
      "Стабильный туроператор с низкой долей отмен броней",
    ],
    probability: { direction: "down", percent: 64, reason: "цена снижается третью неделю подряд, приближается низкий сезон" },
  },
  {
    id: "t2",
    directionId: "turkey-antalya",
    hotel: "Delphin Imperial",
    stars: 5,
    meal: "ai",
    distanceToSea: 20,
    operator: "Anex Tour",
    nights: 7,
    price: 540000,
    trend: 900,
    seed: 2,
    scoreBreakdown: [
      "Одна из лучших цен в направлении на дату вылета",
      "20 м до моря, собственный пляж",
      "Рейтинг отеля 8.9/10 по отзывам",
      "Питание «всё включено» с а-ля-карт ресторанами",
    ],
    probability: { direction: "up", percent: 55, reason: "приближаются августовские даты высокого спроса" },
  },
  {
    id: "t3",
    directionId: "turkey-kemer",
    hotel: "Crystal Waterworld Resort",
    stars: 5,
    meal: "ai",
    distanceToSea: 100,
    operator: "Coral Travel",
    nights: 10,
    price: 580000,
    trend: -500,
    seed: 3,
    scoreBreakdown: [
      "Хорошее соотношение цены и длительности (10 ночей)",
      "Аквапарк на территории — важно для отдыха с детьми",
      "100 м до пляжа через территорию отеля",
      "Рейтинг отеля 8.6/10",
    ],
    probability: { direction: "down", percent: 48, reason: "цена почти не меняется последние 2 недели, лёгкий нисходящий тренд" },
  },
  {
    id: "t4",
    directionId: "egypt-hurghada",
    hotel: "Steigenberger Aqua Magic",
    stars: 5,
    meal: "ai",
    distanceToSea: 30,
    operator: "TezTour",
    nights: 7,
    price: 480000,
    trend: -2200,
    seed: 4,
    scoreBreakdown: [
      "Цена на 15% ниже средней по Хургаде — лучшее предложение в выдаче",
      "30 м до моря, коралловый риф у берега",
      "Рейтинг отеля 9.0/10",
      "Круглогодичное направление, стабильно тёплое море",
    ],
    probability: { direction: "down", percent: 71, reason: "устойчивое снижение цены последние 10 дней, оператор снижает загрузку" },
  },
  {
    id: "t5",
    directionId: "egypt-sharm",
    hotel: "Rixos Sharm El Sheikh",
    stars: 5,
    meal: "ai",
    distanceToSea: 10,
    operator: "Pegas Touristik",
    nights: 7,
    price: 510000,
    trend: 300,
    seed: 5,
    scoreBreakdown: [
      "Цена в пределах среднего по направлению",
      "10 м до моря, лучший пляж в отеле по отзывам",
      "Рейтинг отеля 9.2/10 — самый высокий в выборке",
      "Включены водные виды спорта",
    ],
    probability: { direction: "up", percent: 52, reason: "небольшой рост из-за приближения праздничных дат" },
  },
  {
    id: "t6",
    directionId: "uae-dubai",
    hotel: "Atlantis The Palm",
    stars: 5,
    meal: "bb",
    distanceToSea: 5,
    operator: "Coral Travel",
    nights: 5,
    price: 980000,
    trend: 1500,
    seed: 6,
    scoreBreakdown: [
      "Премиальный отель, цена соответствует уровню 5*",
      "5 м до моря, собственный пляж и аквапарк",
      "Рейтинг отеля 9.4/10",
      "Питание «завтраки» — дешевле, чем аналоги с всё включено",
    ],
    probability: { direction: "up", percent: 67, reason: "старт высокого сезона в Дубае, отели поднимают цены" },
  },
  {
    id: "t7",
    directionId: "uae-dubai",
    hotel: "Rove Downtown Dubai",
    stars: 4,
    meal: "bb",
    distanceToSea: 3200,
    operator: "Anex Tour",
    nights: 5,
    price: 650000,
    trend: -400,
    seed: 7,
    scoreBreakdown: [
      "Бюджетный вариант для направления Дубай",
      "Удалён от моря (3.2 км), но рядом метро и Downtown",
      "Рейтинг отеля 8.7/10",
      "Хорош для городского отдыха, не для пляжного",
    ],
    probability: { direction: "down", percent: 40, reason: "цена стабильна, лёгкие колебания без выраженного тренда" },
  },
  {
    id: "t8",
    directionId: "thailand-phuket",
    hotel: "Katathani Beach Resort",
    stars: 5,
    meal: "hb",
    distanceToSea: 15,
    operator: "TezTour",
    nights: 10,
    price: 890000,
    trend: -1000,
    seed: 8,
    scoreBreakdown: [
      "Цена соответствует среднему при премиальном расположении",
      "15 м до пляжа Ката Ной, один из лучших пляжей Пхукета",
      "Рейтинг отеля 9.3/10",
      "10 ночей — выгоднее в пересчёте на сутки, чем недельные туры",
    ],
    probability: { direction: "down", percent: 58, reason: "приближается конец высокого сезона, операторы снижают цены" },
  },
  {
    id: "t9",
    directionId: "thailand-phuket",
    hotel: "Patong Beach Hotel",
    stars: 4,
    meal: "bb",
    distanceToSea: 150,
    operator: "Pegas Touristik",
    nights: 7,
    price: 610000,
    trend: 200,
    seed: 9,
    scoreBreakdown: [
      "Одна из самых доступных цен по направлению Пхукет",
      "150 м до пляжа Патонг",
      "Рейтинг отеля 8.2/10",
      "Насыщенная инфраструктура рядом (бары, рестораны, шоппинг)",
    ],
    probability: { direction: "up", percent: 45, reason: "цена почти не меняется, небольшие колебания вверх" },
  },
  {
    id: "t10",
    directionId: "vietnam-nhatrang",
    hotel: "Vinpearl Resort Nha Trang",
    stars: 5,
    meal: "ai",
    distanceToSea: 0,
    operator: "Coral Travel",
    nights: 8,
    price: 720000,
    trend: -700,
    seed: 10,
    scoreBreakdown: [
      "Хорошая цена для 5* уровня во Вьетнаме",
      "Отель прямо на пляже (0 м)",
      "Рейтинг отеля 9.0/10",
      "Доступ к парку развлечений VinWonders включён",
    ],
    probability: { direction: "down", percent: 61, reason: "цена снижается последнюю неделю, оператор освобождает загрузку" },
  },
  {
    id: "t11",
    directionId: "maldives-male",
    hotel: "Kandima Maldives",
    stars: 5,
    meal: "hb",
    distanceToSea: 0,
    operator: "TezTour",
    nights: 6,
    price: 1150000,
    trend: 2000,
    seed: 11,
    scoreBreakdown: [
      "Цена высокая, но соответствует уровню виллы на воде",
      "Прямой выход к морю, оверлейный номер",
      "Рейтинг отеля 9.5/10 — топ по всей выдаче",
      "Ограниченное количество номеров в продаже — риск роста цены",
    ],
    probability: { direction: "up", percent: 73, reason: "мало свободных дат у оператора, спрос выше предложения" },
  },
  {
    id: "t12",
    directionId: "egypt-hurghada",
    hotel: "Jaz Aquamarine Resort",
    stars: 4,
    meal: "ai",
    distanceToSea: 40,
    operator: "Anex Tour",
    nights: 7,
    price: 420000,
    trend: -600,
    seed: 12,
    scoreBreakdown: [
      "Самая низкая цена в выборке по Хургаде",
      "40 м до моря, оборудованный пляж",
      "Рейтинг отеля 8.4/10",
      "Хороший вариант для бюджетной поездки с детьми",
    ],
    probability: { direction: "down", percent: 55, reason: "цена плавно снижается, оператор конкурирует за загрузку" },
  },
];

function computeScore(tour, siblings) {
  const prices = siblings.map((t) => t.price);
  const avgPrice = prices.reduce((a, b) => a + b, 0) / prices.length;
  const priceScore = clamp(50 + ((avgPrice - tour.price) / avgPrice) * 120, 0, 100);
  const starsScore = (tour.stars / 5) * 100;
  const distanceScore = clamp(100 - tour.distanceToSea / 20, 0, 100);
  const total = priceScore * 0.45 + starsScore * 0.3 + distanceScore * 0.25;
  return Math.round(clamp(total, 30, 99));
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export const TOURS = RAW_TOURS.map((raw) => {
  const siblings = RAW_TOURS.filter((t) => t.directionId === raw.directionId);
  const score = computeScore(raw, siblings);
  const priceHistory = generatePriceHistory(raw.price, raw.trend, raw.seed);
  const weekAgo = priceHistory[Math.max(priceHistory.length - 8, 0)];
  const delta = raw.price - weekAgo.price;
  const discountPercent = Math.round((-delta / weekAgo.price) * 100);
  return {
    ...raw,
    mealLabel: MEAL_LABELS[raw.meal],
    score,
    priceHistory,
    weekAgoPrice: weekAgo.price,
    weekDelta: delta,
    discountPercent,
  };
});

// Проставляем бейдж "Лучший выбор" — топ по score в каждом направлении.
const bestByDirection = new Map();
for (const tour of TOURS) {
  const current = bestByDirection.get(tour.directionId);
  if (!current || tour.score > current.score) bestByDirection.set(tour.directionId, tour);
}
export const BEST_TOUR_IDS = new Set([...bestByDirection.values()].map((t) => t.id));

export function getDirectionLabel(id) {
  return DIRECTIONS.find((d) => d.id === id)?.label ?? id;
}

export function getTourById(id) {
  return TOURS.find((t) => t.id === id);
}

export function formatPrice(value) {
  return new Intl.NumberFormat("ru-RU").format(value) + " ₸";
}

export const OPERATORS_LIST = OPERATORS;
