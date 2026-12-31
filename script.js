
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

let exchangeRates = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  HUF: 390
};

// Árfolyam-előzmények a mini grafikonokhoz
const rateHistory = {
  USD: [390],
  EUR: [410],
  GBP: [490],
  HUF: [0.0026]
};

const currencyNames = {
  USD: "US Dollar",
  EUR: "Euro",
  GBP: "British Pound",
  HUF: "Hungarian Forint"
};

function formatMoney(value, currency = currentCurrency) {
  return new Intl.NumberFormat("hu-HU", {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "HUF" ? 0 : 2
  }).format(value * exchangeRates[currency]);
}

function updateWallet() {
  const invested = Object.entries(wallet.holdings).reduce(
    (total, [symbol, quantity]) =>
      total + quantity * assets[symbol].price,
    0
  );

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

// TRANSFER CONVERTER

function convertCurrency() {
  const from = document.getElementById("from-currency").value;
  const to = document.getElementById("to-currency").value;
  const amount = Number(
    document.getElementById("transfer-amount").value
  );

  const resultElement = document.getElementById("transfer-result");

  if (!Number.isFinite(amount) || amount < 0) {
    resultElement.textContent = "Enter a valid amount";
    return;
  }

  // Rates are expressed as units per 1 USD
  const amountInUSD = amount / exchangeRates[from];
  const result = amountInUSD * exchangeRates[to];

  resultElement.textContent =
    new Intl.NumberFormat("hu-HU", {
      style: "currency",
      currency: to,
      maximumFractionDigits: to === "HUF" ? 0 : 2
    }).format(result);
}

// MINI CHARTS

function createMiniChart(values) {
  const width = 84;
  const height = 32;

  if (values.length < 2) {
    return `
      <svg class="exchange-rate-chart" viewBox="0 0 84 32">
        <line x1="0" y1="16" x2="84" y2="16"
          stroke="#19d982" stroke-width="2"
          stroke-linecap="round"/>
      </svg>
    `;
  }

  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  const points = values.map((value, index) => {
    const x = (index / (values.length - 1)) * width;
    const y = height - 3 - ((value - min) / range) * (height - 6);
    return `${x},${y}`;
  }).join(" ");

  return `
    <svg class="exchange-rate-chart" viewBox="0 0 84 32">
      <polyline
        points="${points}"
        fill="none"
        stroke="#19d982"
        stroke-width="2.2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  `;
}

function renderExchangeRates() {
  const list = document.getElementById("exchange-rate-list");

  const currencies = ["USD", "EUR", "GBP", "HUF"];

  list.innerHTML = currencies.map(currency => {
    // Minden pénznem értéke HUF-ban
    const value = exchangeRates.HUF / exchangeRates[currency];

    const displayedValue = new Intl.NumberFormat("hu-HU", {
      maximumFractionDigits: currency === "HUF" ? 4 : 2
    }).format(value);

    return `
      <div class="exchange-rate-item">
        <div class="exchange-rate-code">${currency}</div>

        ${createMiniChart(rateHistory[currency])}

        <div class="exchange-rate-value">
          ${currency === "HUF"
            ? "1 HUF = " + displayedValue + " Ft"
            : "1 " + currency + " = " + displayedValue + " Ft"}
        </div>
      </div>
    `;
  }).join("");
}

// EXCHANGE RATE API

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

    // Előzmények frissítése
    rateHistory.USD.push(exchangeRates.HUF);
    rateHistory.EUR.push(exchangeRates.HUF / exchangeRates.EUR);
    rateHistory.GBP.push(exchangeRates.HUF / exchangeRates.GBP);
    rateHistory.HUF.push(1 / exchangeRates.HUF);

    Object.keys(rateHistory).forEach(currency => {
      if (rateHistory[currency].length > 20) {
        rateHistory[currency].shift();
      }
    });

    renderMarkets();
    updateWallet();
    convertCurrency();
    renderExchangeRates();

    document.getElementById("exchange-updated").textContent =
      "Last updated: " + new Date().toLocaleString("hu-HU");

    console.log("Exchange rates updated:", data.rates);

  } catch (error) {
    console.log("Exchange rate update failed:", error);
    renderExchangeRates();

    document.getElementById("exchange-updated").textContent =
      "Showing saved reference rates";
  }
}

// NAVIGATION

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

// WALLET CURRENCY

document.getElementById("currency-select").addEventListener("change", event => {
  currentCurrency = event.target.value;
  renderMarkets();
  updateWallet();
});

// TRANSFER INPUTS

document.getElementById("from-currency").addEventListener("change", convertCurrency);
document.getElementById("to-currency").addEventListener("change", convertCurrency);
document.getElementById("transfer-amount").addEventListener("input", convertCurrency);

// DEMO BUY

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

// ADD VIRTUAL FUNDS

document.getElementById("add-money").addEventListener("click", () => {
  const amount = Number(
    prompt("How much virtual money would you like to add? (USD)")
  );

  if (!Number.isFinite(amount) || amount <= 0) return;

  wallet.cash += amount;
  updateWallet();
});

// START APP

renderMarkets();
updateWallet();
renderExchangeRates();
convertCurrency();

updateExchangeRates();
setInterval(updateExchangeRates, 10 * 60 * 1000);

console.log("TRADING HQ DEMO ONLINE");
