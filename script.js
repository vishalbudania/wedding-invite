document.documentElement.classList.add("js");

/* ---------- Countdown ---------- */
(() => {
  const countdownEl = document.getElementById("countdown");
  const doneEl = document.getElementById("countdown-done");
  if (!countdownEl) return;

  const targetAttr = countdownEl.dataset.target;
  const targetTime = Date.parse(targetAttr);
  if (Number.isNaN(targetTime)) return;

  const units = {
    days: countdownEl.querySelector('[data-unit="days"]'),
    hours: countdownEl.querySelector('[data-unit="hours"]'),
    minutes: countdownEl.querySelector('[data-unit="minutes"]'),
    seconds: countdownEl.querySelector('[data-unit="seconds"]')
  };

  const pad = (n) => String(n).padStart(2, "0");

  const tick = () => {
    const diff = targetTime - Date.now();
    if (diff <= 0) {
      countdownEl.hidden = true;
      if (doneEl) doneEl.hidden = false;
      clearInterval(timerId);
      return;
    }

    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (units.days) units.days.textContent = String(days);
    if (units.hours) units.hours.textContent = pad(hours);
    if (units.minutes) units.minutes.textContent = pad(minutes);
    if (units.seconds) units.seconds.textContent = pad(seconds);
  };

  tick();
  const timerId = window.setInterval(tick, 1000);
})();

/* ---------- Scroll Reveal ---------- */
(() => {
  const items = document.querySelectorAll(".fade-in");
  if (!items.length) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );

  items.forEach((el) => observer.observe(el));
})();

/* ---------- RSVP Form ---------- */
(() => {
  const form = document.getElementById("rsvp-form");
  if (!form) return;

  const nameInput = document.getElementById("name");
  const contactInput = document.getElementById("contact");
  const guestsField = document.getElementById("guests-field");
  const guestsSelect = document.getElementById("guests");
  const submitBtn = document.getElementById("rsvp-submit");
  const statusEl = document.getElementById("rsvp-status");
  const attendanceInputs = form.querySelectorAll('input[name="attendance"]');

  const syncGuestsVisibility = () => {
    const selected = form.querySelector('input[name="attendance"]:checked');
    const attending = !selected || selected.value !== "Regretfully declines";
    if (guestsField) guestsField.hidden = !attending;
    if (!attending && guestsSelect) guestsSelect.value = "1";
  };

  attendanceInputs.forEach((radio) => {
    radio.addEventListener("change", syncGuestsVisibility);
  });
  syncGuestsVisibility();

  const setFieldInvalid = (input, invalid) => {
    const field = input?.closest(".field");
    if (!field) return;
    field.classList.toggle("field--invalid", invalid);
    if (invalid) {
      input.setAttribute("aria-invalid", "true");
    } else {
      input.removeAttribute("aria-invalid");
    }
  };

  const setStatus = (message, type) => {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.className = "form__status";
    if (type) statusEl.classList.add(type);
  };

  [nameInput, contactInput].forEach((input) => {
    input?.addEventListener("input", () => {
      if (input.value.trim()) setFieldInvalid(input, false);
    });
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    setStatus("", "");

    const nameVal = nameInput?.value.trim() || "";
    const contactVal = contactInput?.value.trim() || "";
    const nameInvalid = !nameVal;
    const contactInvalid = !contactVal;

    setFieldInvalid(nameInput, nameInvalid);
    setFieldInvalid(contactInput, contactInvalid);

    if (nameInvalid || contactInvalid) {
      setStatus("Please enter your full name and phone number or email.", "is-error");
      (nameInvalid ? nameInput : contactInput)?.focus();
      return;
    }

    const isGitHubPages = window.location.hostname.endsWith(".github.io");
    const isNetlify = form.hasAttribute("data-netlify") && !isGitHubPages;

    if (!isNetlify && !form.action) {
      setStatus(
        "RSVP form hosting isn't connected on GitHub Pages yet. Add a form endpoint (such as Formspree) or switch back to a host with form handling.",
        "is-error"
      );
      return;
    }

    const formData = new FormData(form);
    const body = new URLSearchParams(formData).toString();
    const endpoint = form.getAttribute("action") || window.location.pathname || "/";

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
    }

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body
      });

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      form.reset();
      syncGuestsVisibility();
      setStatus("Thank you! Your RSVP has been received.", "is-success");
    } catch {
      setStatus(
        "Could not send your RSVP right now. Please try again or reach out to Saloni & Vishal directly.",
        "is-error"
      );
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Send RSVP";
      }
    }
  });
})();
