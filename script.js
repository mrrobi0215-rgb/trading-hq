
// TRADING HQ - DEMO SYSTEM

const wallet = {
  cash: 10000,
  holdings: {}
};

// DEMO árak – egyelőre tesztadatok, nem élő árfolyamok.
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

function formatMoney(value) {
  return "$" + value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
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
  const home = document.getElementById("home-markets");
  const markets = document.getElementById("all-markets");

  home.innerHTML = ["NVDA", "AAPL", "TSLA", "BTC"]
    .map(createMarketItem).join("");

  markets.innerHTML = Object.keys(assets)
    .map(createMarketItem).join("");
}

function renderPortfolio() {
  const container = document.getElementById("portfolio-list");
  const holdings = Object.entries(wallet.holdings);

  if (holdings.length === 0) {
    container.innerHTML =
      '<p class="subtitle">You have no virtual investments yet.</p>';
    return;
  }

  container.innerHTML = holdings.map(([symbol, quantity]) => `
    <div class="market-item">
      <div>
        <div class="market-name">${assets[symbol].name}</div>
        <div class="market-symbol">
          ${quantity.toFixed(6)} ${symbol}
        </div>
      </div>
      <div class="market-price">
        ${formatMoney(quantity * assets[symbol].price)}
      </div>
    </div>
  `).join("");
}

// Alsó menü működése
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

    if (pageName === "portfolio") {
      renderPortfolio();
    }
  });
});

// Virtuális vásárlás
document.getElementById("buy-button").addEventListener("click", () => {
  const symbol = document.getElementById("asset-select").value;
  const amount = Number(
    document.getElementById("trade-amount").value
  );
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
  renderPortfolio();
});

// Virtuális pénz hozzáadása
document.getElementById("add-money").addEventListener("click", () => {
  const amount = Number(
    prompt("How much virtual money would you like to add? (USD)")
  );

  if (!Number.isFinite(amount) || amount <= 0) {
    return;
  }

  wallet.cash += amount;
  updateWallet();
});

// Indítás
renderMarkets();
renderPortfolio();
updateWallet();

console.log("TRADING HQ DEMO ONLINE");
