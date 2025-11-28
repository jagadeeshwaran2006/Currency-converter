const API = "https://api.exchangerate-api.com/v4/latest/";

const fromCurrency = document.getElementById("fromCurrency");
const toCurrency = document.getElementById("toCurrency");
const fromFlag = document.getElementById("fromFlag");
const toFlag = document.getElementById("toFlag");

const amount = document.getElementById("amount");
const result = document.getElementById("result");
const historyList = document.getElementById("historyList");
const swapBtn = document.getElementById("swapBtn");

let rates = {};

async function loadCurrencies() {
  const res = await fetch(API + "USD");
  const data = await res.json();
  rates = data.rates;

  const currencyList = Object.keys(rates);

  currencyList.forEach(cur => {
    fromCurrency.innerHTML += `<option value="${cur}">${cur}</option>`;
    toCurrency.innerHTML += `<option value="${cur}">${cur}</option>`;
  });

  fromCurrency.value = "USD";
  toCurrency.value = "INR";

  updateFlags();
}

loadCurrencies();

function updateFlags() {
  fromFlag.src = `https://flagsapi.com/${fromCurrency.value.substring(0, 2)}/flat/64.png`;
  toFlag.src = `https://flagsapi.com/${toCurrency.value.substring(0, 2)}/flat/64.png`;
}

fromCurrency.addEventListener("change", updateFlags);
toCurrency.addEventListener("change", updateFlags);

/* SWAP */
swapBtn.addEventListener("click", () => {
  const temp = fromCurrency.value;
  fromCurrency.value = toCurrency.value;
  toCurrency.value = temp;
  updateFlags();
  convert();
});

/* AUTO-CONVERT */
amount.addEventListener("input", convert);
fromCurrency.addEventListener("change", convert);
toCurrency.addEventListener("change", convert);

async function convert() {
  let amt = parseFloat(amount.value);
  if (!amt) {
    result.textContent = "Converted Amount: --";
    return;
  }

  const res = await fetch(API + fromCurrency.value);
  const data = await res.json();

  const rate = data.rates[toCurrency.value];
  const output = (amt * rate).toFixed(2);

  result.textContent = `Converted Amount: ${output} ${toCurrency.value}`;

  saveHistory(`${amt} ${fromCurrency.value} → ${output} ${toCurrency.value}`);
}

/* HISTORY (localStorage) */
function saveHistory(text) {
  let history = JSON.parse(localStorage.getItem("history")) || [];
  history.unshift(text);

  history = history.slice(0, 5); // keep last 5
  localStorage.setItem("history", JSON.stringify(history));

  displayHistory();
}

function displayHistory() {
  let history = JSON.parse(localStorage.getItem("history")) || [];
  historyList.innerHTML = "";
  history.forEach(item => {
    historyList.innerHTML += `<li>${item}</li>`;
  });
}

displayHistory();

/* DARK MODE */
document.getElementById("themeToggle").addEventListener("click", () => {
  document.body.classList.toggle("dark");
});
