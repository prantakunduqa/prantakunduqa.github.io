window.Portfolio = window.Portfolio || {};

window.Portfolio.contact = (function () {
  const RECIPIENT_EMAIL = "pritamkundu.pk5@gmail.com";
  const EMAIL_ENDPOINT = `https://formsubmit.co/ajax/${RECIPIENT_EMAIL}`;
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
          href: `mailto:${RECIPIENT_EMAIL}`,
          text: RECIPIENT_EMAIL
        })
      );
      nodes.push(document.createTextNode("."));
    }
    statusEl.replaceChildren(...nodes);
  }

  function validate(name, email, message) {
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

      const name = String(formData.get("Name") || "").trim();
      const email = String(formData.get("Email") || "").trim();
      const message = String(formData.get("Message") || "").trim();

      const error = validate(name, email, message);
      if (error) {
        setStatus(statusEl, "err", error);
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
      setStatus(statusEl, "", "");

      try {
        const response = await fetch(EMAIL_ENDPOINT, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          body: JSON.stringify({
            name,
            email,
            message,
            _replyto: email,
            _subject: `New Portfolio Contact from ${name}`,
            _template: "table",
            _captcha: "false"
          })
        });

        const result = await response.json().catch(() => ({}));
        const isSuccess =
          response.ok && result.success !== false && result.success !== "false";
        if (!isSuccess) {
          throw new Error(result.message || "Request failed");
        }

        setStatus(statusEl, "ok", "Your message has been sent successfully!");
        form.reset();
      } catch (err) {
        const needsActivation =
          err instanceof Error && /activat/i.test(err.message);
        if (needsActivation) {
          setStatus(
            statusEl,
            "err",
            `Activation email sent to ${RECIPIENT_EMAIL}. Please activate it once and try again.`
          );
        } else {
          setStatus(
            statusEl,
            "err",
            "Failed to send message. Please email directly at",
            true
          );
        }
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Send Message →";
      }
    });
  }

  return { init };
})();
