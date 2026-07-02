export function renderSparkline(priceHistory, { width = 160, height = 44 } = {}) {
  const prices = priceHistory.map((p) => p.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const range = max - min || 1;
  const stepX = width / (prices.length - 1);

  const points = prices
    .map((price, i) => {
      const x = i * stepX;
      const y = height - ((price - min) / range) * (height - 6) - 3;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  const trendUp = prices[prices.length - 1] > prices[0];
  const strokeColor = trendUp ? "var(--color-danger)" : "var(--color-success)";

  const lastX = (prices.length - 1) * stepX;
  const lastY = height - ((prices[prices.length - 1] - min) / range) * (height - 6) - 3;

  return `
    <svg class="sparkline" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="График цены за 14 дней">
      <polyline points="${points}" fill="none" stroke="${strokeColor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="${lastX.toFixed(1)}" cy="${lastY.toFixed(1)}" r="3" fill="${strokeColor}" />
    </svg>
  `;
}
