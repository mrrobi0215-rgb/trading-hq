const portfolio = {
  balance: 10000,
  currency: "USD"
};

function updateBalance() {
  const element = document.getElementById("balance");

  if (element) {
    element.textContent =
      "$" + portfolio.balance.toLocaleString("en-US");
  }
}

updateBalance();

// Részvények
const stocks = {
  AAPL: { name: "Apple" },
  NVDA: { name: "NVIDIA" },
  TSLA: { name: "Tesla" }
};

let marketChart = null;
let refreshTimer = null;

// Grafikon létrehozása
const canvas = document.getElementById("marketChart");

if (canvas && typeof Chart !== "undefined") {
  marketChart = new Chart(canvas, {
    type: "line",
    data: {
      labels: [],
      datasets: [{
        label: "Apple",
        data: [],
        borderColor: "#19d982",
        backgroundColor: "rgba(25,217,130,0.08)",
        fill: true,
        tension: 0.3
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: { color: "white" }
        }
      },
      scales: {
        x: {
          ticks: { color: "#858b91" },
          grid: { color: "#242a2e" }
        },
        y: {
          ticks: { color: "#858b91" },
          grid: { color: "#242a2e" }
        }
      }
    }
  });
}

// Részvényadatok lekérése
async function loadStock(symbol) {
  const stock = stocks[symbol];

  if (!stock || !marketChart) return;

  try {
    const url =
      `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?range=1d&interval=5m`;

    const response = await fetch(
      "https://proxy.cors.dev/" + url
    );

    if (!response.ok) {
      throw new Error("Az adatlekérés nem sikerült.");
    }

    const json = await response.json();
    const result = json.chart.result[0];

    const timestamps = result.timestamp;
    const prices = result.indicators.quote[0].close;
const validPrices = prices.filter(price => price !== null);

if (validPrices.length > 0) {
  const lastPrice = validPrices[validPrices.length - 1];
  const previousPrice = validPrices.length > 1
    ? validPrices[validPrices.length - 2]
    : lastPrice;

  const change = lastPrice - previousPrice;
  const changePercent = previousPrice !== 0
    ? (change / previousPrice) * 100
    : 0;

  document.getElementById("stock-price").textContent =
    "$" + lastPrice.toFixed(2);

  const changeElement = document.getElementById("stock-change");

  changeElement.textContent =
    (change >= 0 ? "+" : "") +
    change.toFixed(2) +
    " (" + changePercent.toFixed(2) + "%)";

  changeElement.classList.toggle("positive", change >= 0);
  changeElement.classList.toggle("negative", change < 0);
}
    const labels = [];
    const values = [];

    timestamps.forEach((time, index) => {
      if (prices[index] !== null) {
        labels.push(
          new Date(time * 1000).toLocaleTimeString("hu-HU", {
            hour: "2-digit",
            minute: "2-digit"
          })
        );

        values.push(prices[index]);
      }
    });

    marketChart.data.labels = labels;
    marketChart.data.datasets[0].data = values;
    marketChart.data.datasets[0].label =
      stock.name + " (" + symbol + ")";

    marketChart.update();

    console.log(stock.name + " adatok frissítve.");
  } catch (error) {
    console.error("Hiba:", error);
    console.log("Az adatforrás jelenleg nem elérhető.");
  }
}

// Részvény kiválasztása
let selectedStock = "AAPL";

function selectStock(symbol) {
  if (!stocks[symbol]) return;

  selectedStock = symbol;

  document.querySelectorAll(".stock-btn").forEach(button => {
    button.classList.toggle(
      "active",
      button.textContent.includes(symbol)
    );
  });

  loadStock(symbol);
}

// Automatikus frissítés
selectStock("AAPL");

if (refreshTimer) clearInterval(refreshTimer);

refreshTimer = setInterval(() => {
  loadStock(selectedStock);
}, 60000);

console.log("TRADING HQ ONLINE");