window.Portfolio = window.Portfolio || {};

window.Portfolio.contact = (function () {
  const GOOGLE_SHEET_ENDPOINT =
    "https://script.google.com/macros/s/AKfycbwTO7-ymna6gO30frTnOuqfbjpDpnSUr3BNUGXUb9r0wnKKLjH0a7jVAQL6PlUQxQM/exec";
  const FALLBACK_EMAIL = "pranta@arogga.net";
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function setStatus(statusEl, kind, message, includeMailFallback = false) {
    const { el } = window.Portfolio.utils;
    statusEl.className = kind ? `contact-status ${kind}` : "contact-status";
    if (!message) {
      statusEl.replaceChildren();
      return;
    }
    const nodes = [document.createTextNode(message)];
    if (includeMailFallback) {
      nodes.push(document.createTextNode(" "));
      nodes.push(
        el("a", {
          href: `mailto:${FALLBACK_EMAIL}`,
          text: FALLBACK_EMAIL
        })
      );
      nodes.push(document.createTextNode("."));
    }
    statusEl.replaceChildren(...nodes);
  }

  function validate(formData) {
    const name = String(formData.get("Name") || "").trim();
    const email = String(formData.get("Email") || "").trim();
    const message = String(formData.get("Message") || "").trim();

    if (name.length < 2) return "Please enter your full name.";
    if (!EMAIL_PATTERN.test(email)) return "Please enter a valid email address.";
    if (message.length < 5) return "Please enter a message (at least 5 characters).";
    return null;
  }

  function init() {
    const form = document.getElementById("contact-form");
    const submitBtn = document.getElementById("contact-submit");
    const statusEl = document.getElementById("contact-status");
    if (!form || !submitBtn || !statusEl) return;

    form.addEventListener("submit", async event => {
      event.preventDefault();
      const formData = new FormData(form);

      // Honeypot check: ignore automated spam silently
      if (String(formData.get("website") || "").trim() !== "") {
        form.reset();
        setStatus(statusEl, "ok", "Your message has been sent successfully!");
        return;
      }

      const error = validate(formData);
      if (error) {
        setStatus(statusEl, "err", error);
        return;
      }

      formData.delete("website");
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
      setStatus(statusEl, "", "");

      try {
        const payload = new URLSearchParams(formData);
        // NOTE: Apps Script returns an opaque response under no-cors, so server HTTP errors cannot be inspected here.
        await fetch(GOOGLE_SHEET_ENDPOINT, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
          body: payload.toString()
        });
        setStatus(statusEl, "ok", "Your message has been sent successfully!");
        form.reset();
      } catch {
        setStatus(
          statusEl,
          "err",
          "Failed to send message. Please email directly at",
          true
        );
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Send Message →";
      }
    });
  }

  return { init };
})();
