(function () {
  "use strict";

  const config = window.TEJAS_CONFIG;

  function formatCurrency(value) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(Number(value || 0));
  }

  function formatPhone(phone) {
    const digits = String(phone || "").replace(/\D/g, "");
    if (digits.length === 12 && digits.startsWith("91")) {
      return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
    }
    return phone || "";
  }

  function getConfigValue(path) {
    return path.split(".").reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined), config);
  }

  function hydrateConfigValues() {
    document.querySelectorAll("[data-config]").forEach((node) => {
      const value = getConfigValue(node.dataset.config);
      if (value === undefined) return;
      if (node.dataset.format === "currency") {
        node.textContent = formatCurrency(value);
      } else if (node.dataset.format === "phone") {
        node.textContent = formatPhone(value);
      } else if (node.dataset.format === "percent") {
        node.textContent = `${Math.round(Number(value) * 100)}%`;
      } else {
        node.textContent = Array.isArray(value) ? value.join(", ") : value;
      }
    });

    document.querySelectorAll("[data-phone-link]").forEach((link) => {
      const phone = getConfigValue(`company.${link.dataset.phoneLink}`);
      if (!phone) return;
      link.href = `tel:${phone}`;
      if (!link.dataset.keepText) link.textContent = formatPhone(phone);
    });

    document.querySelectorAll("[data-email-link]").forEach((link) => {
      const email = config.company.email;
      link.href = `mailto:${email}`;
      if (!link.dataset.keepText) link.textContent = email;
    });
  }

  function openWhatsApp(messageKey = "general") {
    const msg = config.whatsappMessages[messageKey] || config.whatsappMessages.general;
    const number = config.company.whatsapp;
    const url = `https://wa.me/${number}?text=${encodeURIComponent(msg)}`;
    window.open(url, "_blank", "noopener");
  }

  function makeWhatsAppUrl(message) {
    return `https://wa.me/${config.company.whatsapp}?text=${encodeURIComponent(message)}`;
  }

  function setupNavigation() {
    const nav = document.querySelector(".site-nav");
    const menuButton = document.querySelector(".mobile-menu-btn");
    const navLinks = document.querySelector(".nav-links");
    const currentPage = window.location.pathname.split("/").pop() || "index.html";

    document.querySelectorAll(".nav-link").forEach((link) => {
      const href = link.getAttribute("href");
      if (href === currentPage || (currentPage === "" && href === "index.html")) {
        link.classList.add("active");
      }
    });

    const handleScroll = () => {
      if (!nav) return;
      nav.classList.toggle("nav-scrolled", window.scrollY > 12);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    if (menuButton && navLinks) {
      menuButton.addEventListener("click", () => {
        const isOpen = navLinks.classList.toggle("open");
        menuButton.setAttribute("aria-expanded", String(isOpen));
      });

      navLinks.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
          navLinks.classList.remove("open");
          menuButton.setAttribute("aria-expanded", "false");
        });
      });
    }
  }

  function setupFaqs() {
    document.querySelectorAll(".faq-question").forEach((button) => {
      button.addEventListener("click", () => {
        const item = button.closest(".faq-item");
        if (!item) return;
        const isOpen = item.classList.toggle("open");
        button.setAttribute("aria-expanded", String(isOpen));
      });
    });
  }

  function setupCounters() {
    const counters = document.querySelectorAll("[data-counter]");
    if (!counters.length || !("IntersectionObserver" in window)) return;

    const animate = (counter) => {
      const target = Number(counter.dataset.counter || 0);
      const suffix = counter.dataset.suffix || "";
      const prefix = counter.dataset.prefix || "";
      const duration = 1200;
      const start = performance.now();

      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = target * eased;
        counter.textContent = `${prefix}${counter.dataset.decimal ? value.toFixed(1) : Math.round(value).toLocaleString("en-IN")}${suffix}`;
        if (progress < 1) requestAnimationFrame(tick);
      }

      requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animate(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.35 });

    counters.forEach((counter) => observer.observe(counter));
  }

  function renderSubsidyTable() {
    const body = document.querySelector("[data-subsidy-table]");
    if (!body) return;
    const s = config.subsidy;
    body.innerHTML = `
      <tr>
        <td>Up to ${s.tier1kW} kW</td>
        <td>${formatCurrency(s.tier1Amount)}</td>
        <td>Residential rooftop systems under PM Surya Ghar</td>
      </tr>
      <tr>
        <td>${s.tier1kW}-${s.maxSubsidyKw} kW</td>
        <td>${formatCurrency(s.tier2Amount)} per additional kW after ${s.tier1kW} kW</td>
        <td>Calculated up to the eligible cap</td>
      </tr>
      <tr>
        <td>Maximum support</td>
        <td>${formatCurrency(s.maxSubsidyAmount)}</td>
        <td>Final eligibility depends on current portal rules and DISCOM approval</td>
      </tr>
    `;
  }

  function setupMiniCalculator() {
    const forms = document.querySelectorAll("[data-mini-calculator]");
    forms.forEach((form) => {
      const output = form.querySelector("[data-mini-output]");
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const bill = Number(form.querySelector("[name='bill']").value || 0);
        const type = form.querySelector("[name='propertyType']").value || "residential";
        const unitCost = config.pricing.avgUnitCost;
        const sun = config.calculator.avgSunHoursPerDay;
        const efficiency = config.calculator.systemEfficiency;
        const kW = Math.max(1, (bill / unitCost) / (sun * 30 * efficiency));
        const priceKey = `${type}PerKw`;
        const cost = kW * config.pricing[priceKey];
        const savings = kW * sun * 30 * efficiency * unitCost;
        if (output) {
          output.classList.remove("hidden");
          output.innerHTML = `<strong>${kW.toFixed(1)} kW recommended</strong><span>${formatCurrency(savings)} estimated monthly savings. Full details on calculator page.</span>`;
        }
        const params = new URLSearchParams({ bill: String(Math.round(bill)), type });
        form.querySelector("[data-calculator-link]")?.setAttribute("href", `calculator.html?${params.toString()}`);
      });
    });
  }

  function injectMobileCta() {
    if (document.querySelector(".mobile-cta-bar")) return;
    const bar = document.createElement("div");
    bar.className = "mobile-cta-bar";
    bar.innerHTML = `
      <a href="tel:${config.company.phone1}" aria-label="Call Ashu">📞 Call Ashu</a>
      <button type="button" onclick="openWhatsApp('general')" aria-label="Open WhatsApp">💬 WhatsApp</button>
      <button type="button" onclick="openWhatsApp('quote')" aria-label="Get quote">📋 Get Quote</button>
    `;
    document.body.appendChild(bar);
  }

  function setupAos() {
    if (window.AOS) {
      window.AOS.init({
        duration: 700,
        once: true,
        offset: 80,
        easing: "ease-out-cubic"
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    hydrateConfigValues();
    setupNavigation();
    setupFaqs();
    setupCounters();
    renderSubsidyTable();
    setupMiniCalculator();
    injectMobileCta();
    setupAos();
  });

  window.openWhatsApp = openWhatsApp;
  window.makeWhatsAppUrl = makeWhatsAppUrl;
  window.formatTejasCurrency = formatCurrency;
  window.formatTejasPhone = formatPhone;
})();
