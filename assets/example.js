(() => {
  const chart = document.getElementById("chart");
  if (!chart) return;

  const buttons = document.querySelectorAll("[data-period]");
  const reading = document.getElementById("reading");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Invented closing prices, fixed so each window uses exactly the same ticks.
  const prices = [
    93.2, 94.8, 93.9, 96.3, 95.7, 97.1, 100.8, 99.6,
    101.5, 104.2, 102.8, 105.6, 101.4, 102.3, 98.6, 99.5,
    97.1, 94.8, 96.6, 95.1, 99.2, 101.8, 100.3, 103.5,
    105.4, 104.2, 108.8, 107.3, 109.5, 113.4, 110.9, 111.8,
    106.4, 107.2, 104.1, 105.7, 102.2, 100.5, 101.4, 98.3,
    100.8, 99.6, 103.2, 105.8, 104.3, 108.2, 110.1, 108.4,
    112.3, 114.8, 111.3, 112.9, 109.1, 107.6, 109.4, 106.8,
    109.8, 112.5, 111.1, 114.2, 116.7, 115.3, 118.5, 117.2
  ];

  const x = index => 42 + index * 424 / (prices.length - 1);
  const y = value => 177 - (value - 90) * 5.5;
  const points = (values, start = 0) => values.map((value, i) =>
    `${x(i + start).toFixed(2)},${y(value).toFixed(2)}`
  ).join(" ");

  chart.innerHTML = `
    <defs>
      <linearGradient id="mean-fill" x2="0" y2="1">
        <stop stop-color="var(--accent)" stop-opacity=".2"/>
        <stop offset="1" stop-color="var(--accent)" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <g font-size="14" font-family="var(--mono)" fill="var(--muted)">
      ${[90, 100, 110, 120].map(value => `
        <path d="M42 ${y(value)}H466" stroke="var(--line)"/>
        <text x="32" y="${y(value) + 5}" text-anchor="end">${value}</text>
      `).join("")}
      ${[1, 16, 32, 48, 64].map(tick => `
        <text x="${x(tick - 1)}" y="202" text-anchor="middle">${tick}</text>
      `).join("")}
    </g>
    <g data-series stroke-linejoin="round" stroke-linecap="round" fill="none">
      <polyline points="${points(prices)}" stroke="var(--muted)" stroke-width="1.8" stroke-dasharray="4 3"/>
      <g data-mean></g>
    </g>`;

  const series = chart.querySelector("[data-series]");
  const mean = chart.querySelector("[data-mean]");
  let drawing;
  let observer;

  function reveal(element, duration) {
    drawing?.cancel();
    if (reduced.matches || !element.animate) return;
    drawing = element.animate(
      [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)" }],
      { duration, easing: "ease-out" }
    );
  }

  function render(period) {
    // A full window is needed. Leave the warm-up ticks empty.
    const first = period - 1;
    const values = prices.slice(first).map((_, i) =>
      prices.slice(i, i + period).reduce((sum, price) => sum + price, 0) / period
    );
    const line = points(values, first);
    const last = values[values.length - 1];
    mean.innerHTML = `
      <polygon points="${x(first)},177 ${line} 466,177" fill="url(#mean-fill)"/>
      <polyline points="${line}" stroke="var(--accent)" stroke-width="3"/>
      <circle cx="466" cy="${y(last)}" r="9" fill="var(--accent)" opacity=".18"/>
      <circle cx="466" cy="${y(last)}" r="4.5" fill="var(--accent)"/>`;

    buttons.forEach(button => {
      button.setAttribute("aria-pressed", String(Number(button.dataset.period) === period));
    });
    document.querySelectorAll("[data-window]").forEach(span => { span.textContent = period; });
    chart.setAttribute("aria-label",
      `Illustrative closing prices over ${prices.length} ticks and their trailing ${period}-tick mean, starting at tick ${period}. Both rise overall.`);
    reading.textContent = `Last close ${prices[prices.length - 1].toFixed(2)} · ${period}-tick mean ${last.toFixed(2)}`;
  }

  render(3);
  if (!reduced.matches && "IntersectionObserver" in window) {
    observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      reveal(series, 950);
    }, { threshold: 0.2 });
    observer.observe(chart);
  }
  reduced.addEventListener?.("change", () => { if (reduced.matches) drawing?.cancel(); });
  buttons.forEach(button => button.addEventListener("click", () => {
    if (button.getAttribute("aria-pressed") === "true") return;
    observer?.disconnect();
    render(Number(button.dataset.period));
    reveal(mean, 370);
  }));
})();
