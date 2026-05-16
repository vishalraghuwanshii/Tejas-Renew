(function () {
  "use strict";

  const config = window.TEJAS_CONFIG;

  function getMessageNode(formElement) {
    let node = formElement.querySelector(".form-message");
    if (!node) {
      node = document.createElement("div");
      node.className = "form-message";
      formElement.appendChild(node);
    }
    return node;
  }

  function showFormSuccess(formElement) {
    const node = getMessageNode(formElement);
    node.className = "form-message success";
    node.textContent = "धन्यवाद! आपकी जानकारी मिल गई है। Tejas Solar टीम जल्द संपर्क करेगी।";
    formElement.reset();
  }

  function showFormError(formElement) {
    const node = getMessageNode(formElement);
    node.className = "form-message error";
    if (config.company.formspreeId === "YOUR_FORMSPREE_ID") {
      node.textContent = "Formspree ID अभी कॉन्फिगर नहीं है। कृपया WhatsApp या कॉल से संपर्क करें।";
      return;
    }
    node.textContent = "फॉर्म भेजने में समस्या आई। कृपया WhatsApp या कॉल से संपर्क करें।";
  }

  async function submitLeadForm(formElement, formType = "general") {
    const formData = new FormData(formElement);
    formData.append("_subject", `New Solar Lead - ${formType} - Tejas Solar`);
    formData.append("form_type", formType);

    if (config.company.formspreeId === "YOUR_FORMSPREE_ID") {
      showFormError(formElement);
      return;
    }

    try {
      const response = await fetch(`https://formspree.io/f/${config.company.formspreeId}`, {
        method: "POST",
        body: formData,
        headers: { "Accept": "application/json" }
      });
      if (response.ok) {
        showFormSuccess(formElement);
        openWhatsApp("quote");
      } else {
        showFormError(formElement);
      }
    } catch (error) {
      showFormError(formElement);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-lead-form]").forEach((form) => {
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const submitButton = form.querySelector("[type='submit']");
        const original = submitButton ? submitButton.textContent : "";
        if (submitButton) {
          submitButton.disabled = true;
          submitButton.textContent = "भेजा जा रहा है...";
        }
        submitLeadForm(form, form.dataset.leadForm || "general").finally(() => {
          if (submitButton) {
            submitButton.disabled = false;
            submitButton.textContent = original;
          }
        });
      });
    });
  });

  window.submitLeadForm = submitLeadForm;
  window.showFormSuccess = showFormSuccess;
  window.showFormError = showFormError;
})();
