(function () {
  "use strict";

  const config = window.TEJAS_CONFIG;
  const form = document.querySelector("[data-solar-calculator]");
  if (!form) return;

  const state = {
    step: 1,
    propertyType: "residential",
    roofType: "RCC Flat",
    roofArea: "Medium",
    backup: "No",
    city: "Ashoknagar",
    bill: 3500,
    latestResult: null
  };

  const qs = new URLSearchParams(window.location.search);
  if (qs.get("bill")) state.bill = Math.max(500, Number(qs.get("bill")));
  if (qs.get("type")) state.propertyType = qs.get("type");

  function currency(value) {
    return window.formatTejasCurrency ? window.formatTejasCurrency(value) : `Rs ${Math.round(value).toLocaleString("en-IN")}`;
  }

  function calculateSubsidy(kW, propertyType) {
    if (propertyType !== "residential") return 0;
    const s = config.subsidy;
    const eligibleKw = Math.min(kW, s.maxSubsidyKw);
    if (eligibleKw <= 0) return 0;
    let subsidy = s.tier1Amount;
    if (eligibleKw > s.tier1kW) {
      subsidy += (eligibleKw - s.tier1kW) * s.tier2Amount;
    }
    return Math.min(subsidy, s.maxSubsidyAmount);
  }

  function getPricePerKw(propertyType) {
    const key = `${propertyType}PerKw`;
    return config.pricing[key] || config.pricing.residentialPerKw;
  }

  function calculateSolar(input) {
    const monthlyUnits = input.bill / config.pricing.avgUnitCost;
    const kW = Math.max(1, monthlyUnits / (config.calculator.avgSunHoursPerDay * 30 * config.calculator.systemEfficiency));
    const adjustedKw = input.backup === "Yes" ? kW * 1.08 : kW;
    const cost = adjustedKw * getPricePerKw(input.propertyType);
    const subsidy = calculateSubsidy(adjustedKw, input.propertyType);
    const netCost = Math.max(0, cost - subsidy);
    const monthlySavings = adjustedKw * config.calculator.avgSunHoursPerDay * 30 * config.calculator.systemEfficiency * config.pricing.avgUnitCost;
    const annualSavings = monthlySavings * 12;
    const payback = annualSavings > 0 ? netCost / annualSavings : 0;
    let totalSavings = 0;
    for (let year = 0; year < 25; year += 1) {
      totalSavings += annualSavings * Math.pow(1 - config.calculator.annualDegradationRate, year);
    }
    totalSavings -= netCost;
    return {
      kW: adjustedKw,
      cost,
      subsidy,
      netCost,
      monthlySavings,
      annualSavings,
      payback,
      totalSavings: Math.max(0, totalSavings)
    };
  }

  function syncInputs() {
    const billRange = form.querySelector("#monthlyBillRange");
    const billNumber = form.querySelector("#monthlyBillNumber");
    const city = form.querySelector("#city");
    if (billRange) billRange.value = state.bill;
    if (billNumber) billNumber.value = state.bill;
    if (city) city.value = state.city;

    form.querySelectorAll("[data-choice]").forEach((button) => {
      const key = button.dataset.choice;
      button.classList.toggle("active", state[key] === button.dataset.value);
      button.setAttribute("aria-pressed", String(state[key] === button.dataset.value));
    });
  }

  function setStep(step) {
    state.step = Math.min(3, Math.max(1, step));
    form.querySelectorAll(".wizard-step").forEach((panel) => {
      panel.classList.toggle("active", Number(panel.dataset.step) === state.step);
    });
    form.querySelectorAll(".step-tab").forEach((tab) => {
      tab.classList.toggle("active", Number(tab.dataset.stepTab) === state.step);
    });
    if (state.step === 3) renderResults();
  }

  function renderResults() {
    const result = calculateSolar(state);
    state.latestResult = result;
    const setText = (selector, value) => {
      const node = document.querySelector(selector);
      if (node) node.textContent = value;
    };

    setText("[data-result='kw']", `${result.kW.toFixed(1)} kW`);
    setText("[data-result='cost']", currency(result.cost));
    setText("[data-result='subsidy']", currency(result.subsidy));
    setText("[data-result='netCost']", currency(result.netCost));
    setText("[data-result='monthlySavings']", currency(result.monthlySavings));
    setText("[data-result='annualSavings']", currency(result.annualSavings));
    setText("[data-result='payback']", `${result.payback.toFixed(1)} years`);
    setText("[data-result='totalSavings']", currency(result.totalSavings));

    const billBar = document.querySelector("[data-bar='bill']");
    const savingsBar = document.querySelector("[data-bar='savings']");
    if (billBar && savingsBar) {
      const max = Math.max(state.bill, result.monthlySavings);
      billBar.style.width = `${Math.max(8, (state.bill / max) * 100)}%`;
      savingsBar.style.width = `${Math.max(8, (result.monthlySavings / max) * 100)}%`;
    }
  }

  function setupEvents() {
    const billRange = form.querySelector("#monthlyBillRange");
    const billNumber = form.querySelector("#monthlyBillNumber");
    const city = form.querySelector("#city");

    [billRange, billNumber].forEach((input) => {
      if (!input) return;
      input.addEventListener("input", () => {
        state.bill = Number(input.value || 0);
        if (input === billRange && billNumber) billNumber.value = state.bill;
        if (input === billNumber && billRange) billRange.value = state.bill;
      });
    });

    if (city) {
      city.addEventListener("change", () => {
        state.city = city.value;
      });
    }

    form.querySelectorAll("[data-choice]").forEach((button) => {
      button.addEventListener("click", () => {
        state[button.dataset.choice] = button.dataset.value;
        syncInputs();
      });
    });

    form.querySelectorAll("[data-next-step]").forEach((button) => {
      button.addEventListener("click", () => setStep(Number(button.dataset.nextStep)));
    });

    form.querySelectorAll("[data-prev-step]").forEach((button) => {
      button.addEventListener("click", () => setStep(Number(button.dataset.prevStep)));
    });

    const shareButton = document.querySelector("[data-share-results]");
    if (shareButton) {
      shareButton.addEventListener("click", () => {
        const result = state.latestResult || calculateSolar(state);
        const message = [
          "नमस्ते! मैंने Tejas Solar calculator इस्तेमाल किया।",
          `City: ${state.city}`,
          `Property: ${state.propertyType}`,
          `Monthly bill: ${currency(state.bill)}`,
          `Recommended system: ${result.kW.toFixed(1)} kW`,
          `Net cost after subsidy: ${currency(result.netCost)}`,
          `Estimated monthly savings: ${currency(result.monthlySavings)}`,
          "कृपया फ्री साइट सर्वे के लिए संपर्क करें।"
        ].join("\\n");
        window.open(window.makeWhatsAppUrl(message), "_blank", "noopener");
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    syncInputs();
    setupEvents();
    setStep(1);
  });

  window.TejasSolarCalculator = {
    calculateSolar,
    calculateSubsidy
  };
})();
