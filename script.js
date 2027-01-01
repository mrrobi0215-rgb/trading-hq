// SUPABASE CONNECTION
const SUPABASE_URL = "https://wyqqhpcohivmxzpkkrxj.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_MvOkWaVjXltq34rFEVSRDQ_W2Cn44OX";
const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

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

function renderMarketItem(symbol, clickable = false) {
  const asset = assets[symbol];
  const changeClass = asset.change >= 0 ? "positive" : "negative";
  const sign = asset.change > 0 ? "+" : "";

  return `
    <div class="market-item ${clickable ? "market-clickable" : ""}" ${clickable ? `role="button" tabindex="0" data-asset="${symbol}"` : ""}>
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
      allSymbols.map(symbol => renderMarketItem(symbol, true)).join("");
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
      button.classList.toggle("active", button.dataset.page === "home");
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

function sellAsset() {
  const symbol = $("trade-asset")?.value;
  const amount = Number($("trade-amount")?.value);
  if (!symbol || !Number.isFinite(amount) || amount <= 0) {
    showMessage("trade-message", "Adj meg egy érvényes összeget!", false);
    return;
  }
  const quantity = amount / assets[symbol].price;
  const available = wallet.holdings[symbol] || 0;
  if (quantity > available) {
    showMessage("trade-message", "Nincs elegendő virtuális eszközöd az eladáshoz!", false);
    return;
  }
  wallet.holdings[symbol] -= quantity;
  wallet.cash += amount;
  addTransaction("SELL", symbol, amount, quantity);
  updateWallet();
  $("trade-amount").value = "";
  showMessage("trade-message", `Sikeres demóeladás: ${formatQuantity(quantity)} ${symbol}`);
}
if ($("sell-button")) $("sell-button").addEventListener("click", sellAsset);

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


// ASSET DETAILS: clickable rows are enabled only in the Markets list.
const assetMeta = {
  AAPL: {
    icon: "A",
    description: "Apple designs and sells consumer electronics, software and digital services. This screen uses illustrative demo values.",
    cap: "$3.8T",
    volume: "52.4M"
  },
  NVDA: {
    icon: "N",
    description: "NVIDIA develops graphics processors and computing platforms used in gaming, AI and data centres. This screen uses illustrative demo values.",
    cap: "$3.4T",
    volume: "180.2M"
  },
  TSLA: {
    icon: "T",
    description: "Tesla designs electric vehicles, energy storage products and related software. This screen uses illustrative demo values.",
    cap: "$1.1T",
    volume: "96.1M"
  },
  BTC: {
    icon: "₿",
    description: "Bitcoin is a decentralised cryptocurrency that operates on a public blockchain. This screen uses illustrative demo values.",
    cap: "$1.9T",
    volume: "$38.2B"
  },
  ETH: {
    icon: "Ξ",
    description: "Ethereum is a blockchain network that supports smart contracts and decentralised applications. This screen uses illustrative demo values.",
    cap: "$410B",
    volume: "$17.8B"
  },
  SOL: {
    icon: "◎",
    description: "Solana is a blockchain platform designed for fast transactions and decentralised applications. This screen uses illustrative demo values.",
    cap: "$92B",
    volume: "$3.1B"
  },
  XRP: {
    icon: "X",
    description: "XRP is a digital asset associated with the XRP Ledger payment network. This screen uses illustrative demo values.",
    cap: "$130B",
    volume: "$2.2B"
  },
  BNB: {
    icon: "B",
    description: "BNB is the digital asset used across parts of the BNB Chain ecosystem. This screen uses illustrative demo values.",
    cap: "$100B",
    volume: "$1.8B"
  },
  DOGE: {
    icon: "Ð",
    description: "Dogecoin is a cryptocurrency that began as a community-driven digital currency. This screen uses illustrative demo values.",
    cap: "$48B",
    volume: "$1.4B"
  },
  USDT: {
    icon: "₮",
    description: "Tether is a stablecoin designed to track the value of the US dollar. This screen uses illustrative demo values.",
    cap: "$140B",
    volume: "$65B"
  }
};

let selectedAsset = "AAPL";
let selectedChartRange = "1d";
let chartValues = [];
let chartPointer = null;
let chartResizeObserver = null;

function openAsset(symbol) {
  if (!assets[symbol]) return;

  selectedAsset = symbol;
  selectedChartRange = "1d";

  const asset = assets[symbol];
  const meta = assetMeta[symbol] || {
    icon: symbol[0],
    description: "Asset information is provided for educational demonstration only.",
    cap: "—",
    volume: "—"
  };

  $("asset-symbol").textContent = symbol;
  $("asset-detail-name").textContent = asset.name;
  $("asset-detail-icon").textContent = meta.icon;
  $("asset-detail-price").textContent = formatMoney(asset.price);

  const changeAmount = asset.price * asset.change / 100;
  const changeEl = $("asset-detail-change");

  changeEl.textContent =
    `${changeAmount >= 0 ? "+" : ""}${formatMoney(changeAmount)} (${asset.change >= 0 ? "+" : ""}${asset.change.toFixed(2)}%) today`;

  changeEl.className = asset.change >= 0 ? "positive" : "negative";

  $("asset-day-high").textContent = formatMoney(asset.price * 1.018);
  $("asset-day-low").textContent = formatMoney(asset.price * 0.982);
  $("asset-market-cap").textContent = meta.cap;
  $("asset-volume").textContent = meta.volume;
  $("asset-description-text").textContent = meta.description;

  document.querySelectorAll(".chart-period").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.range === selectedChartRange
    );
  });

  generateChartValues();
  showPage("asset-detail");
  drawAssetChart();
}

function generateChartValues() {
  const asset = assets[selectedAsset];
  const count = 72;
  let value = asset.price * (1 - asset.change / 100);

  chartValues = [];

  const volatility = Math.max(asset.price * 0.002, 0.000001);

  for (let i = 0; i < count; i++) {
    value += (Math.random() - 0.49) * volatility;
    chartValues.push(value);
  }

  chartValues[count - 1] = asset.price;
}

function chartLabel(index) {
  const now = new Date();

  const units = {
    "1m": 60000,
    "1h": 3600000,
    "1d": 86400000,
    "1w": 604800000,
    "1mo": 2592000000,
    "1y": 31536000000
  };

  const t = new Date(
    now.getTime() -
    (units[selectedChartRange] || units["1d"]) *
    (chartValues.length - 1 - index) /
    (chartValues.length - 1)
  );

  if (selectedChartRange === "1m" || selectedChartRange === "1h") {
    return t.toLocaleTimeString("hu-HU", {
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  return t.toLocaleDateString("hu-HU", {
    month: "short",
    day: "numeric"
  });
}

function drawAssetChart() {
  const canvas = $("asset-chart");
  if (!canvas || !chartValues.length) return;

  const rect = canvas.getBoundingClientRect();
  const width = Math.max(300, rect.width);
  const height = Math.max(220, rect.height);
  const dpr = window.devicePixelRatio || 1;

  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);

  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const pad = {
    left: 8,
    right: 72,
    top: 16,
    bottom: 28
  };

  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const min = Math.min(...chartValues);
  const max = Math.max(...chartValues);
  const spread = (max - min) || Math.max(max * 0.01, 1);

  const lo = min - spread * 0.12;
  const hi = max + spread * 0.12;

  const x = i =>
    pad.left + (i / (chartValues.length - 1)) * plotW;

  const y = v =>
    pad.top + (1 - (v - lo) / (hi - lo)) * plotH;

  const positive =
    chartValues[chartValues.length - 1] >= chartValues[0];

  const lineColor = positive ? "#00e59b" : "#ff555f";

  ctx.font = "10px Arial";
  ctx.fillStyle = "#84918e";
  ctx.textAlign = "right";

  for (let i = 0; i <= 4; i++) {
    const val = hi - (hi - lo) * i / 4;
    const yy = pad.top + plotH * i / 4;

    ctx.strokeStyle = "#26302f";
    ctx.setLineDash([]);
    ctx.lineWidth = 1;

    ctx.beginPath();
    ctx.moveTo(pad.left, yy);
    ctx.lineTo(pad.left + plotW, yy);
    ctx.stroke();

    const label =
      selectedCurrency === "HUF"
        ? Math.round(val * exchangeRates.HUF).toLocaleString("hu-HU") + " Ft"
        : (currencySymbols[selectedCurrency] || "$") +
          (val * (exchangeRates[selectedCurrency] || 1)).toFixed(2);

    ctx.fillText(label, width - 4, yy + 3);
  }

  ctx.textAlign = "left";

  [0, 0.5, 1].forEach(p => {
    const idx = Math.round(p * (chartValues.length - 1));
    ctx.fillText(
      chartLabel(idx),
      pad.left + p * plotW,
      height - 7
    );
  });

  ctx.beginPath();

  chartValues.forEach((v, i) => {
    if (i === 0) {
      ctx.moveTo(x(i), y(v));
    } else {
      ctx.lineTo(x(i), y(v));
    }
  });

  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 2.2;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.stroke();

  // Current-price marker at the final point.
  const lastX = x(chartValues.length - 1);
  const lastY = y(chartValues[chartValues.length - 1]);

  ctx.beginPath();
  ctx.arc(lastX, lastY, 4, 0, Math.PI * 2);
  ctx.fillStyle = lineColor;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(lastX, lastY, 8, 0, Math.PI * 2);
  ctx.strokeStyle = lineColor + "66";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  if (chartPointer !== null) {
    const idx = Math.max(
      0,
      Math.min(
        chartValues.length - 1,
        Math.round(
          (chartPointer.x - pad.left) /
          plotW *
          (chartValues.length - 1)
        )
      )
    );

    const px = x(idx);
    const py = y(chartValues[idx]);

    ctx.save();
    ctx.strokeStyle = "#aab3b0";
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 5]);

    ctx.beginPath();
    ctx.moveTo(px, pad.top);
    ctx.lineTo(px, pad.top + plotH);
    ctx.moveTo(pad.left, py);
    ctx.lineTo(pad.left + plotW, py);
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(px, py, 4, 0, Math.PI * 2);
    ctx.fillStyle = "#dce4e1";
    ctx.fill();

    const tooltip = $("chart-tooltip");
    const value = chartValues[idx] * (exchangeRates[selectedCurrency] || 1);

    const price =
      selectedCurrency === "HUF"
        ? Math.round(value).toLocaleString("hu-HU") + " Ft"
        : (currencySymbols[selectedCurrency] || "$") + value.toFixed(2);

    tooltip.textContent = `${price} · ${chartLabel(idx)}`;
    tooltip.style.display = "block";
    tooltip.style.left = Math.min(Math.max(6, px + 10), width - 155) + "px";
    tooltip.style.top = Math.max(4, py - 35) + "px";
  } else {
    $("chart-tooltip").style.display = "none";
  }
}

function setChartPointer(event) {
  const canvas = $("asset-chart");
  const rect = canvas.getBoundingClientRect();

  chartPointer = {
    x: event.clientX - rect.left
  };

  drawAssetChart();
}

function clearChartPointer() {
  chartPointer = null;
  drawAssetChart();
}
if ($("market-list")) {
  $("market-list").addEventListener("click", event => {
    const row = event.target.closest("[data-asset]");
    if (row) openAsset(row.dataset.asset);
  });

  $("market-list").addEventListener("keydown", event => {
    const row = event.target.closest("[data-asset]");

    if (row && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      openAsset(row.dataset.asset);
    }
  });
}

if ($("asset-back-button")) {
  $("asset-back-button").addEventListener("click", () => {
    showPage("markets");
  });
}

if ($("asset-trade-button")) {
  $("asset-trade-button").addEventListener("click", () => {
    if ($("trade-asset")) {
      $("trade-asset").value = selectedAsset;
    }

    showPage("trade");
  });
}

document.querySelectorAll(".chart-period").forEach(button => {
  button.addEventListener("click", () => {
    selectedChartRange = button.dataset.range;
    chartPointer = null;

    document.querySelectorAll(".chart-period").forEach(b => {
      b.classList.toggle("active", b === button);
    });

    generateChartValues();
    drawAssetChart();
  });
});

if ($("asset-chart")) {
  $("asset-chart").addEventListener("mousemove", setChartPointer);

  $("asset-chart").addEventListener(
    "touchmove",
    event => {
      if (event.touches[0]) {
        setChartPointer(event.touches[0]);
      }
    },
    { passive: true }
  );

  $("asset-chart").addEventListener("mouseleave", clearChartPointer);
  $("asset-chart").addEventListener("touchend", clearChartPointer);

  window.addEventListener("resize", () => {
    if ($("asset-detail-page")?.classList.contains("active")) {
      drawAssetChart();
    }
  });
}

function initializeApp() {
  updateWallet();
  renderMarkets();
  renderHistory();
  renderDemoQR();
  renderTransfer();
  renderRates();
  fetchExchangeRates();

  // Reference exchange rates are requested every 10 minutes.
  setInterval(fetchExchangeRates, 10 * 60 * 1000);
}


// SUPABASE AUTHENTICATION
let tradingAppInitialized = false;

function showAuthForm(form) {
  ["login-form", "register-form", "forgot-form"].forEach(id => {
    const element = $(id);

    if (element) {
      element.hidden = id !== form;
    }
  });

  const message = $("auth-message");

  if (message) {
    message.textContent = "";
    message.style.color = "#ff6262";
  }
}

function setAuthMessage(message, success = false) {
  const element = $("auth-message");

  if (!element) return;

  element.textContent = message;
  element.style.color = success ? "#24d17e" : "#ff6262";
}

function openTradingApp() {
  const authScreen = $("auth-screen");
  const app = $("trading-app");

  if (authScreen) {
    authScreen.style.display = "none";
  }

  if (app) {
    app.style.display = "block";
  }

  if (!tradingAppInitialized) {
    tradingAppInitialized = true;
    initializeApp();
  }
}

function openAuthScreen() {
  const authScreen = $("auth-screen");
  const app = $("trading-app");

  if (authScreen) {
    authScreen.style.display = "flex";
  }

  if (app) {
    app.style.display = "none";
  }
}

$("show-register")?.addEventListener("click", () => {
  showAuthForm("register-form");
});

$("show-login")?.addEventListener("click", () => {
  showAuthForm("login-form");
});

$("forgot-button")?.addEventListener("click", () => {
  showAuthForm("forgot-form");
});

$("back-login")?.addEventListener("click", () => {
  showAuthForm("login-form");
});


// REGISTRATION
$("register-button")?.addEventListener("click", async () => {
  const name = $("register-name")?.value.trim() || "";
  const email = $("register-email")?.value.trim() || "";
  const password = $("register-password")?.value || "";

  if (!name || !email || !password) {
    setAuthMessage("Please fill in every field.");
    return;
  }

  if (password.length < 8) {
    setAuthMessage("Password must be at least 8 characters.");
    return;
  }

  const button = $("register-button");

  if (button) {
    button.disabled = true;
  }

  setAuthMessage("Creating your account...", true);

  try {
    const { data, error } = await supabaseClient.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name
        },
        emailRedirectTo: window.location.origin
      }
    });

    if (error) {
      throw error;
    }

    if (data.session) {
      setAuthMessage(
        "Account created. Opening your demo dashboard...",
        true
      );

      openTradingApp();
    } else {
      showAuthForm("login-form");

      setAuthMessage(
        "Check your inbox for the confirmation email, then sign in.",
        true
      );
    }
  } catch (error) {
    setAuthMessage(error.message || "Registration failed.");
  } finally {
    if (button) {
      button.disabled = false;
    }
  }
});


// LOGIN
$("login-button")?.addEventListener("click", async () => {
  const email = $("login-email")?.value.trim() || "";
  const password = $("login-password")?.value || "";

  if (!email || !password) {
    setAuthMessage("Please enter your email and password.");
    return;
  }

  const button = $("login-button");

  if (button) {
    button.disabled = true;
  }

  setAuthMessage("Signing in...", true);

  try {
    const { error } = await supabaseClient.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      throw error;
    }

    setAuthMessage("Signed in successfully.", true);
    openTradingApp();
  } catch (error) {
    setAuthMessage(error.message || "Sign in failed.");
  } finally {
    if (button) {
      button.disabled = false;
    }
  }
});


// RESTORE EXISTING SESSION
(async function checkExistingSession() {
  openAuthScreen();

  try {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
      throw error;
    }

    if (data.session) {
      openTradingApp();
    }
  } catch (error) {
    console.error("Could not check Supabase session:", error);

    setAuthMessage(
      "Could not connect to the account service. Please refresh and try again."
    );
  }
})();


// PWA SERVICE WORKER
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
// =====================================
// 2027 GOAL – SUPABASE INTEGRATION
// =====================================

const GOAL_TARGET = 1000000;

function formatGoalFt(amount) {
  return Math.round(amount).toLocaleString("hu-HU") + " Ft";
}

function updateGoalDisplay(total) {
  const percent = Math.min(100, Math.floor((total / GOAL_TARGET) * 100));
  const remaining = Math.max(0, GOAL_TARGET - total);

  const circles = [
    $("goal-circle"),
    $("goal-circle-large")
  ];

  circles.forEach(circle => {
    if (circle) {
      const degrees = percent * 3.6;
      circle.style.background = `
        conic-gradient(
          #19d879 0deg,
          #19d879 ${degrees}deg,
          #303a33 ${degrees}deg,
          #303a33 360deg
        )
      `;
    }
  });

  if ($("goal-earned-preview")) {
    $("goal-earned-preview").textContent = formatGoalFt(total);
  }

  if ($("goal-earned-small")) {
    $("goal-earned-small").textContent = formatGoalFt(total);
  }

  if ($("goal-percent-preview")) {
    $("goal-percent-preview").textContent = percent + "%";
  }

  if ($("goal-earned")) {
    $("goal-earned").textContent = formatGoalFt(total);
  }

  if ($("goal-total-earned")) {
    $("goal-total-earned").textContent = formatGoalFt(total);
  }

  if ($("goal-percent")) {
    $("goal-percent").textContent = percent + "% COMPLETE";
  }

  if ($("goal-remaining-small")) {
    $("goal-remaining-small").textContent = formatGoalFt(remaining);
  }

  if ($("goal-remaining")) {
    $("goal-remaining").textContent = formatGoalFt(remaining);
  }
}

async function loadGoalIncome() {
  const history = $("goal-history");

  try {
    const { data: userData, error: userError } =
      await supabaseClient.auth.getUser();

    if (userError || !userData.user) {
      throw new Error("Please log in to view your goal.");
    }

    const { data, error } = await supabaseClient
      .from("goal_income")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    const total = data.reduce(
      (sum, item) => sum + Number(item.amount),
      0
    );

    updateGoalDisplay(total);

    if (!history) return;

    if (data.length === 0) {
      history.innerHTML =
        '<p class="muted">No income recorded yet.</p>';
      return;
    }

    history.innerHTML = "";

    data.forEach(item => {
      const entry = document.createElement("div");
      entry.className = "goal-history-item";

      const details = document.createElement("div");

      const source = document.createElement("span");
      source.textContent = item.source;

      const date = document.createElement("small");
      date.className = "muted";
      date.textContent = new Date(item.created_at).toLocaleDateString("hu-HU");

      details.appendChild(source);
      details.appendChild(document.createElement("br"));
      details.appendChild(date);

      const amount = document.createElement("strong");
      amount.textContent = "+" + formatGoalFt(item.amount);

      entry.appendChild(details);
      entry.appendChild(amount);

      history.appendChild(entry);
    });

  } catch (error) {
    console.error("Goal loading error:", error);

    if (history) {
      history.textContent = "Could not load income data.";
    }
  }
}

// OPEN GOAL
if ($("open-goal-button")) {
  $("open-goal-button").addEventListener("click", async () => {
    $("goal-entry-card").hidden = true;
    $("goal-details-page").hidden = false;

    await loadGoalIncome();
  });
}

// BACK TO PROFILE
if ($("goal-back-button")) {
  $("goal-back-button").addEventListener("click", () => {
    $("goal-details-page").hidden = true;
    $("goal-entry-card").hidden = false;
  });
}

// ADD INCOME
if ($("goal-add-income")) {
  $("goal-add-income").addEventListener("click", async () => {
    const amountInput = $("goal-income-amount");
    const sourceInput = $("goal-income-source");
    const message = $("goal-message");
    const button = $("goal-add-income");

    const amount = Number(amountInput.value);
    const source = sourceInput.value.trim();

    if (!Number.isSafeInteger(amount) || amount <= 0) {
      message.textContent = "Enter a valid positive amount.";
      return;
    }

    if (!source || source.length > 80) {
      message.textContent = "Enter a source (maximum 80 characters).";
      return;
    }

    button.disabled = true;
    message.textContent = "Saving income...";

    try {
      const { data: userData, error: userError } =
        await supabaseClient.auth.getUser();

      if (userError || !userData.user) {
        throw new Error("Please log in first.");
      }

      const { error } = await supabaseClient
        .from("goal_income")
        .insert({
          user_id: userData.user.id,
          amount: amount,
          source: source
        });

      if (error) throw error;

      amountInput.value = "";
      sourceInput.value = "";

      message.textContent = "Income saved successfully!";

      await loadGoalIncome();

    } catch (error) {
      console.error("Goal save error:", error);
      message.textContent = error.message || "Could not save income.";
    } finally {
      button.disabled = false;
    }
  });
}

// INITIAL GOAL DISPLAY
updateGoalDisplay(0);

console.log("2027 GOAL system loaded.");