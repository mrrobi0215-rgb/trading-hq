
// TRADING HQ - DEMO SYSTEM

const wallet = {
  cash: 10000,
  holdings: {}
};

const assets = {
  AAPL: { name: "Apple", price: 250, change: 1.82 },
  NVDA: { name: "NVIDIA", price: 140, change: 3.45 },
  TSLA: { name: "Tesla", price: 350, change: -1.25 },
  BTC:  { name: "Bitcoin", price: 95000, change: 2.64 },
  SOL:  { name: "Solana", price: 190, change: 4.12 },
  ETH:  { name: "Ethereum", price: 3500, change: 1.35 },
  WBTC: { name: "Wrapped Bitcoin", price: 95000, change: 2.61 },
  USDT: { name: "Tether", price: 1, change: 0.01 },
  XRP:  { name: "XRP", price: 2.4, change: -0.75 },
  BNB:  { name: "BNB", price: 700, change: 1.15 },
  DOGE: { name: "Dogecoin", price: 0.32, change: 2.20 }
};

let currentCurrency = "USD";
async function updateExchangeRates() {
  try {
    const response = await fetch(
      "https://api.frankfurter.dev/v1/latest?base=USD&symbols=EUR,GBP,HUF"
    );

    if (!response.ok) {
      throw new Error("Exchange rate error");
    }

    const data = await response.json();

    exchangeRates = {
      USD: 1,
      EUR: data.rates.EUR,
      GBP: data.rates.GBP,
      HUF: data.rates.HUF
    };

    renderMarkets();
    updateWallet();

    console.log("Exchange rates updated:", data.rates);
  } catch (error) {
    console.log("Exchange rate update failed:", error);
  }
}

updateExchangeRates();
setInterval(updateExchangeRates, 10 * 60 * 1000);

function formatMoney(value) {
  return new Intl.NumberFormat("hu-HU", {
    style: "currency",
    currency: currentCurrency,
    maximumFractionDigits: currentCurrency === "HUF" ? 0 : 2
  }).format(value * exchangeRates[currentCurrency]);
}

function getInvestedValue() {
  return Object.entries(wallet.holdings).reduce(
    (total, [symbol, quantity]) =>
      total + quantity * assets[symbol].price,
    0
  );
}

function updateWallet() {
  const invested = getInvestedValue();
  const total = wallet.cash + invested;

  document.getElementById("total-balance").textContent =
    formatMoney(total);

  document.getElementById("available-balance").textContent =
    formatMoney(wallet.cash);

  document.getElementById("trade-balance").textContent =
    formatMoney(wallet.cash);
}

function createMarketItem(symbol) {
  const asset = assets[symbol];
  const changeClass = asset.change < 0 ? "negative" : "";

  return `
    <div class="market-item">
      <div>
        <div class="market-name">${asset.name}</div>
        <div class="market-symbol">${symbol}</div>
      </div>
      <div>
        <div class="market-change ${changeClass}">
          ${asset.change > 0 ? "+" : ""}${asset.change.toFixed(2)}%
        </div>
        <div class="market-price">
          ${formatMoney(asset.price)}
        </div>
      </div>
    </div>
  `;
}

function renderMarkets() {
  document.getElementById("home-markets").innerHTML =
    ["NVDA", "AAPL", "TSLA", "BTC"]
      .map(createMarketItem).join("");

  document.getElementById("all-markets").innerHTML =
    Object.keys(assets).map(createMarketItem).join("");
}

function renderPortfolio() {
  // A Portfolio oldal már nincs a menüben.
}

// Alsó menü
document.querySelectorAll(".nav-btn").forEach(button => {
  button.addEventListener("click", () => {
    const pageName = button.dataset.page;

    document.querySelectorAll(".page").forEach(page => {
      page.classList.remove("active");
    });

    document.getElementById(pageName).classList.add("active");

    document.querySelectorAll(".nav-btn").forEach(nav => {
      nav.classList.remove("active");
    });

    button.classList.add("active");
  });
});

// Pénznemválasztó
document.getElementById("currency-select").addEventListener("change", event => {
  currentCurrency = event.target.value;
  renderMarkets();
  updateWallet();
});

// Virtuális vásárlás
document.getElementById("buy-button").addEventListener("click", () => {
  const symbol = document.getElementById("asset-select").value;
  const amount = Number(document.getElementById("trade-amount").value);
  const message = document.getElementById("trade-message");

  if (!Number.isFinite(amount) || amount <= 0) {
    message.textContent = "Enter a valid amount.";
    return;
  }

  if (amount > wallet.cash) {
    message.textContent = "Not enough virtual funds.";
    return;
  }

  const quantity = amount / assets[symbol].price;

  wallet.cash -= amount;
  wallet.holdings[symbol] =
    (wallet.holdings[symbol] || 0) + quantity;

  message.textContent =
    "Demo purchase successful: " + assets[symbol].name;

  document.getElementById("trade-amount").value = "";

  updateWallet();
});

// Virtuális pénz hozzáadása
document.getElementById("add-money").addEventListener("click", () => {
  const amount = Number(
    prompt("How much virtual money would you like to add? (USD)")
  );

  if (!Number.isFinite(amount) || amount <= 0) return;

  wallet.cash += amount;
  updateWallet();
});

// Indítás
renderMarkets();
updateWallet();

console.log("TRADING HQ DEMO ONLINE");
