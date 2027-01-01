
const wallet = {
  cash: 10000,
  holdings: {}
};

const assets = {
  AAPL: { name: "Apple", price: 250, change: 1.25 },
  NVDA: { name: "NVIDIA", price: 140, change: 2.45 },
  TSLA: { name: "Tesla", price: 350, change: -1.15 },
  BTC: { name: "Bitcoin", price: 95000, change: 1.8 },
  ETH: { name: "Ethereum", price: 3400, change: 0.9 },
  SOL: { name: "Solana", price: 190, change: 3.2 },
  XRP: { name: "XRP", price: 2.2, change: -0.5 },
  BNB: { name: "BNB", price: 700, change: 0.7 },
  DOGE: { name: "Dogecoin", price: 0.32, change: 2.1 },
  USDT: { name: "Tether", price: 1, change: 0 }
};

let selectedCurrency = "USD";
let exchangeRates = { USD: 1, EUR: 0.92, GBP: 0.79, HUF: 390 };
let rateHistory = { USD: [], EUR: [], GBP: [], HUF: [] };
let transactions = [];

const currencySymbols = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  HUF: "Ft"
};

const currencyNames = {
  USD: "US Dollar",
  EUR: "Euro",
  GBP: "British Pound",
  HUF: "Hungarian Forint"
};

const $ = (id) => document.getElementById(id);

function formatMoney(value, currency = selectedCurrency) {
  const converted = value * (exchangeRates[currency] || 1);

  if (currency === "HUF") {
    return Math.round(converted).toLocaleString("hu-HU") + " Ft";
  }

  return (currencySymbols[currency] || "$") +
    converted.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
}

function formatQuantity(value) {
  return Number(value).toLocaleString("en-US", {
    maximumFractionDigits: 8
  });
}

function getPortfolioValue() {
  let total = wallet.cash;

  Object.keys(wallet.holdings).forEach(symbol => {
    const quantity = wallet.holdings[symbol] || 0;
    total += quantity * assets[symbol].price;
  });

  return total;
}

function updateWallet() {
  const total = getPortfolioValue();

  if ($("total-balance")) {
    $("total-balance").textContent = formatMoney(total);
  }

  if ($("available-balance")) {
    $("available-balance").textContent = formatMoney(wallet.cash);
  }

  if ($("trade-balance")) {
    $("trade-balance").textContent = formatMoney(wallet.cash);
  }

  if ($("deposit-balance")) {
    $("deposit-balance").textContent = formatMoney(wallet.cash);
  }

  if ($("daily-change")) {
    $("daily-change").textContent = "DEMO MARKET";
  }

  renderMarkets();
}

function renderMarketItem(symbol) {
  const asset = assets[symbol];
  const changeClass = asset.change >= 0 ? "positive" : "negative";
  const sign = asset.change > 0 ? "+" : "";

  return `
    <div class="market-item">
      <div class="market-left">
        <div class="asset-icon">${symbol.slice(0, 1)}</div>
        <div class="asset-name">
          <strong>${asset.name}</strong>
          <small>${symbol}</small>
        </div>
      </div>
      <div class="market-right">
        <strong>${formatMoney(asset.price, selectedCurrency)}</strong>
        <small class="${changeClass}">${sign}${asset.change}%</small>
      </div>
    </div>
  `;
}

function renderMarkets() {
  const allSymbols = Object.keys(assets);
  const homeSymbols = ["AAPL", "NVDA", "TSLA", "BTC", "ETH", "SOL"];

  if ($("market-list")) {
    $("market-list").innerHTML =
      allSymbols.map(renderMarketItem).join("");
  }

  if ($("home-market-list")) {
    $("home-market-list").innerHTML =
      homeSymbols.map(renderMarketItem).join("");
  }
}

function showPage(pageName) {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.remove("active");
  });

  const target = $(pageName + "-page");

  if (target) {
    target.classList.add("active");
  }

  document.querySelectorAll(".nav-btn").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.page === pageName
    );
  });

  if (
    ["deposit", "send-crypto", "qr-code", "news", "history"].includes(pageName)
  ) {
    document.querySelectorAll(".nav-btn").forEach(button => {
      button.classList.toggle(button.dataset.page === "home", "active");
    });
  }

  if (pageName === "history") renderHistory();
  if (pageName === "qr-code") renderDemoQR();
}

document.querySelectorAll(".nav-btn").forEach(button => {
  button.addEventListener("click", () => {
    showPage(button.dataset.page);
  });
});

document.querySelectorAll(".quick-action").forEach(button => {
  button.addEventListener("click", () => {
    showPage(button.dataset.page);
  });
});

document.querySelectorAll("[data-page]").forEach(button => {
  if (button.classList.contains("nav-btn") ||
      button.classList.contains("quick-action")) return;

  button.addEventListener("click", () => {
    showPage(button.dataset.page);
  });
});

if ($("currency-selector")) {
  $("currency-selector").addEventListener("change", event => {
    selectedCurrency = event.target.value;

    if ($("profile-currency")) {
      $("profile-currency").textContent = selectedCurrency;
    }

    updateWallet();
    renderTransfer();
    renderRates();
  });
}

function showMessage(id, message, success = true) {
  const element = $(id);
  if (!element) return;

  element.textContent = message;
  element.style.color = success ? "var(--green)" : "var(--red)";
}

function addTransaction(type, symbol, usdAmount, quantity, details = "") {
  transactions.unshift({
    type,
    symbol,
    usdAmount,
    quantity,
    details,
    date: new Date().toLocaleString("hu-HU")
  });

  renderHistory();
}

function buyAsset() {
  const symbol = $("trade-asset").value;
  const amount = Number($("trade-amount").value);

  if (!Number.isFinite(amount) || amount <= 0) {
    showMessage("trade-message", "Adj meg egy érvényes összeget!", false);
    return;
  }

  if (amount > wallet.cash) {
    showMessage("trade-message", "Nincs elegendő virtuális egyenleged!", false);
    return;
  }

  const quantity = amount / assets[symbol].price;

  wallet.cash -= amount;
  wallet.holdings[symbol] = (wallet.holdings[symbol] || 0) + quantity;

  addTransaction("BUY", symbol, amount, quantity);
  updateWallet();

  $("trade-amount").value = "";
  showMessage("trade-message", `Sikeres demóvásárlás: ${formatQuantity(quantity)} ${symbol}`);
}

if ($("buy-button")) {
  $("buy-button").addEventListener("click", buyAsset);
}

function depositCrypto() {
  const symbol = $("deposit-asset").value;
  const amount = Number($("deposit-amount").value);
if (amount > 10000) {
  showMessage("deposit-message", "A maximális Deposit 10,000 USD!", false);
  return;
}
  if (!Number.isFinite(amount) || amount <= 0) {
    showMessage("deposit-message", "Adj meg egy érvényes összeget!", false);
    return;
  }

  if (amount > wallet.cash) {
    showMessage("deposit-message", "Nincs elegendő virtuális egyenleged!", false);
    return;
  }

  const quantity = amount / assets[symbol].price;

  wallet.cash -= amount;
  wallet.holdings[symbol] = (wallet.holdings[symbol] || 0) + quantity;

  addTransaction("DEMO DEPOSIT", symbol, amount, quantity);

  updateWallet();
  $("deposit-amount").value = "";

  showMessage(
    "deposit-message",
    `Sikeres demó jóváírás: ${formatQuantity(quantity)} ${symbol}`
  );
}

if ($("deposit-button")) {
  $("deposit-button").addEventListener("click", depositCrypto);
}

function sendCrypto() {
  const symbol = $("send-asset").value;
  const amount = Number($("send-amount").value);
  const recipient = $("send-recipient").value.trim();

  if (!Number.isFinite(amount) || amount <= 0) {
    showMessage("send-message", "Adj meg egy érvényes összeget!", false);
    return;
  }

  if (!recipient) {
    showMessage("send-message", "Adj meg egy demó címzettnevet!", false);
    return;
  }

  const quantity = amount / assets[symbol].price;
  const available = wallet.holdings[symbol] || 0;

  if (quantity > available) {
    showMessage("send-message", "Nincs elegendő virtuális kriptód!", false);
    return;
  }

  wallet.holdings[symbol] -= quantity;

  if (wallet.holdings[symbol] < 0.000000001) {
    wallet.holdings[symbol] = 0;
  }

  addTransaction("DEMO SEND", symbol, amount, quantity, recipient);

  updateWallet();

  $("send-amount").value = "";
  $("send-recipient").value = "";

  showMessage(
    "send-message",
    `Demó küldés rögzítve: ${formatQuantity(quantity)} ${symbol}`
  );
}

if ($("send-button")) {
  $("send-button").addEventListener("click", sendCrypto);
}

function renderHistory() {
  const container = $("transaction-history");
  if (!container) return;

  if (transactions.length === 0) {
    container.innerHTML = '<p class="muted">No demo transactions yet.</p>';
    return;
  }

  container.innerHTML = transactions.map(transaction => `
    <div class="market-item">
      <div class="asset-name">
        <strong>${transaction.type} · ${transaction.symbol}</strong>
        <small>${transaction.date}</small>
        ${transaction.details
          ? `<small>Recipient: ${escapeHTML(transaction.details)}</small>`
          : ""}
      </div>
      <div class="market-right">
        <strong>${formatMoney(transaction.usdAmount)}</strong>
        <small>${formatQuantity(transaction.quantity)} ${transaction.symbol}</small>
      </div>
    </div>
  `).join("");
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function renderDemoQR() {
  const container = $("qr-display");
  if (!container) return;

  if (container.dataset.ready === "true") return;

  const cells = [
    "1111111001001",
    "1000001010111",
    "1011101010001",
    "1011101001101",
    "1011101010101",
    "1000001011001",
    "1111111010101",
    "0000000000000",
    "1101011011101",
    "0010110100010",
    "1110101110101",
    "1001010011010",
    "1111111010111"
  ];

  let squares = "";

  cells.forEach((row, y) => {
    [...row].forEach((cell, x) => {
      if (cell === "1") {
        squares += `<rect x="${x}" y="${y}" width="1" height="1" />`;
      }
    });
  });

  container.innerHTML = `
    <svg viewBox="0 0 13 13" xmlns="http://www.w3.org/2000/svg"
      role="img" aria-label="Decorative demo pattern">
      <rect width="13" height="13" fill="white"/>
      <g fill="black">${squares}</g>
    </svg>
  `;

  container.dataset.ready = "true";
}

function renderTransfer() {
  const amount = Number($("transfer-amount")?.value || 0);
  const from = $("transfer-from")?.value || "USD";
  const to = $("transfer-to")?.value || "HUF";

  if (!Number.isFinite(amount)) return;

  const usdValue = amount / (exchangeRates[from] || 1);
  const result = usdValue * (exchangeRates[to] || 1);

  if ($("transfer-result")) {
    $("transfer-result").textContent =
      to === "HUF"
        ? Math.round(result).toLocaleString("hu-HU") + " Ft"
        : (currencySymbols[to] || "") + result.toFixed(2);
  }
}

["transfer-amount", "transfer-from", "transfer-to"].forEach(id => {
  if ($(id)) {
    $(id).addEventListener("input", renderTransfer);
    $(id).addEventListener("change", renderTransfer);
  }
});

function createSparkline(currency) {
  const values = rateHistory[currency] || [];

  if (values.length < 2) {
    return `
      <svg class="sparkline" viewBox="0 0 85 30">
        <polyline points="2,15 83,15"></polyline>
      </svg>
    `;
  }

  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  const points = values.map((value, index) => {
    const x = 2 + index * (81 / (values.length - 1));
    const y = 26 - ((value - min) / range) * 22;
    return `${x},${y}`;
  }).join(" ");

  return `
    <svg class="sparkline" viewBox="0 0 85 30">
      <polyline points="${points}"></polyline>
    </svg>
  `;
}

function renderRates() {
  const container = $("exchange-rate-list");
  if (!container) return;

  const currencies = ["USD", "EUR", "GBP", "HUF"];

  container.innerHTML = currencies.map(currency => {
    const rate = exchangeRates.HUF / exchangeRates[currency];

    return `
      <div class="exchange-rate-item">
        <div class="rate-currency">${currency}</div>
        ${createSparkline(currency)}
        <div class="rate-value">
          ${currency === "HUF"
            ? "1 Ft"
            : rate.toLocaleString("hu-HU", {
                maximumFractionDigits: 2
              }) + " Ft"}
        </div>
      </div>
    `;
  }).join("");
}

async function fetchExchangeRates() {
  try {
    const response = await fetch(
      "https://api.frankfurter.dev/v1/latest?base=USD&symbols=EUR,GBP,HUF"
    );

    if (!response.ok) throw new Error("Rate request failed");

    const data = await response.json();

    exchangeRates = {
      USD: 1,
      EUR: data.rates.EUR,
      GBP: data.rates.GBP,
      HUF: data.rates.HUF
    };

    Object.keys(exchangeRates).forEach(currency => {
      rateHistory[currency].push(exchangeRates[currency]);

      if (rateHistory[currency].length > 20) {
        rateHistory[currency].shift();
      }
    });

    renderRates();
    renderTransfer();
    updateWallet();

    if ($("rates-updated")) {
      $("rates-updated").textContent =
        "Updated " + new Date().toLocaleTimeString("hu-HU");
    }
  } catch (error) {
    console.warn("Exchange rates unavailable; using demo reference rates.");
    renderRates();
    renderTransfer();
  }
}

function initializeApp() {
  updateWallet();
  renderMarkets();
  renderHistory();
  renderDemoQR();
  renderTransfer();
  renderRates();
  fetchExchangeRates();

  // Lekérdezés 10 percenként. A szolgáltató referenciaárfolyamai
  // ettől még nem feltétlenül változnak minden lekérdezéskor.
  setInterval(fetchExchangeRates, 10 * 60 * 1000);
}

initializeApp();

// TRADING HQ – PWA SERVICE WORKER
if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      const registration = await navigator.serviceWorker.register(
        "./service-worker.js"
      );

      await registration.update();

      console.log("TRADING HQ update system is active.");
    } catch (error) {
      console.error("PWA registration failed:", error);
    }
  });
}
