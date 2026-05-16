// js/config.js -- EDIT THIS FILE TO UPDATE PRICING, SUBSIDY, CONTACT INFO
const TEJAS_CONFIG = {
  company: {
    name: "Tejas Solar",
    brand: "Tejas Renew",
    tagline: "भरोसेमंद सोलर सॉल्यूशन",
    phone1: "+919179155380",
    phone2: "+917880291335",
    whatsapp: "919179155380",
    email: "contact@tejassolar.in",
    formspreeId: "YOUR_FORMSPREE_ID", // replace after signup
  },
  founders: [
    { name: "Ashutosh Raghuwanshi", nickname: "Ashu", phone: "+919179155380", role: "Co-Founder & Operations" },
    { name: "Aman Raghuwanshi", phone: "+917880291335", role: "Co-Founder & Business Development" }
  ],
  locations: ["Ashoknagar", "Guna", "Madhya Pradesh"],
  subsidy: {
    maxSubsidyAmount: 78000,          // Rs -- PM Surya Ghar max residential
    tier1kW: 3,                        // kW threshold for tier 1
    tier1Amount: 30000,               // Rs subsidy up to 3kW
    tier2kW: 3,                        // additional kW (3-10kW range)
    tier2Amount: 18000,               // Rs per additional kW after 3kW (up to cap)
    maxSubsidyKw: 10,                 // max kW eligible
    schemeNames: ["PM Surya Ghar Muft Bijli Yojana", "MP State Solar Scheme"],
    lastUpdated: "2025-01-01",        // update when policy changes
  },
  pricing: {
    residentialPerKw: 65000,          // Rs per kW installed (residential)
    commercialPerKw: 55000,           // Rs per kW installed (commercial)
    industrialPerKw: 48000,           // Rs per kW installed (industrial)
    avgUnitCost: 8,                   // Rs per kWh (MP electricity tariff)
    panelWarrantyYears: 30,
    inverterWarrantyYears: 10,
  },
  calculator: {
    avgSunHoursPerDay: 5.5,           // Madhya Pradesh average peak sun hours
    systemEfficiency: 0.8,            // derate for losses
    annualDegradationRate: 0.005,     // 0.5% per year panel degradation
    paybackRangeNote: "1-2 years with subsidy",
  },
  whatsappMessages: {
    general: "नमस्ते! मुझे Tejas Solar से फ्री साइट सर्वे के बारे में जानकारी चाहिए।",
    quote: "नमस्ते! मुझे अपने घर/व्यवसाय के लिए सोलर पैनल का कोटेशन चाहिए।",
    subsidy: "नमस्ते! PM Surya Ghar सब्सिडी के बारे में जानकारी चाहिए।",
    calculator: "नमस्ते! मैंने सोलर कैलकुलेटर इस्तेमाल किया। मुझे और जानकारी चाहिए।",
  }
};

window.TEJAS_CONFIG = TEJAS_CONFIG;
