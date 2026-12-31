(() => {
  "use strict";

  // Flag JS so CSS only hides .fade-in elements when we can reveal them.
  document.documentElement.classList.add("js");

  /* ---------- Scroll fade-ins ---------- */
  const revealables = document.querySelectorAll(".fade-in");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    revealables.forEach((el, i) => {
      el.style.transitionDelay = `${(i % 4) * 80}ms`; // gentle stagger
      observer.observe(el);
    });
  } else {
    revealables.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Countdown ---------- */
  const countdown = document.getElementById("countdown");
  if (countdown) {
    const target = new Date(countdown.dataset.target).getTime();
    const doneMsg = document.getElementById("countdown-done");
    const cells = {
      days: countdown.querySelector('[data-unit="days"]'),
      hours: countdown.querySelector('[data-unit="hours"]'),
      minutes: countdown.querySelector('[data-unit="minutes"]'),
    };
    const MIN = 60_000, HOUR = 60 * MIN, DAY = 24 * HOUR;

    const tick = () => {
      const diff = target - Date.now();
      if (Number.isNaN(target) || diff <= 0) {
        clearInterval(timer);
        if (Number.isNaN(target)) return; // bad data-target: leave placeholders
        countdown.hidden = true;
        doneMsg.hidden = false;
        return;
      }
      cells.days.textContent = Math.floor(diff / DAY);
      cells.hours.textContent = String(Math.floor((diff % DAY) / HOUR)).padStart(2, "0");
      cells.minutes.textContent = String(Math.floor((diff % HOUR) / MIN)).padStart(2, "0");
    };
    const timer = setInterval(tick, 1000);
    tick();
  }

  /* ---------- RSVP form ---------- */
  const form = document.getElementById("rsvp-form");
  if (!form) return;

  const status = document.getElementById("rsvp-status");
  const submit = document.getElementById("rsvp-submit");
  const guestsField = document.getElementById("guests-field");
  const attending = () => form.elements.attendance.value === "Joyfully accepts";

  const setStatus = (message, type) => {
    status.textContent = message;
    status.className = `form__status is-${type}`;
  };

  // Hide guest count when declining.
  form.addEventListener("change", (e) => {
    if (e.target.name === "attendance") guestsField.hidden = !attending();
  });

  const validate = () => {
    let valid = true;
    ["name", "contact"].forEach((id) => {
      const input = form.elements[id];
      const bad = !input.value.trim();
      input.closest(".field").classList.toggle("field--invalid", bad);
      input.setAttribute("aria-invalid", String(bad));
      if (bad && valid) input.focus();
      valid = valid && !bad;
    });
    return valid;
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!validate()) {
      setStatus("Please add your name and a phone number or email.", "error");
      return;
    }

    const body = new URLSearchParams(new FormData(form));
    if (!attending()) body.set("guests", "0");

    submit.disabled = true;
    setStatus("Sending…", "info");

    try {
      const res = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const first = form.elements.name.value.trim().split(/\s+/)[0];
      const accepted = attending(); // read before reset() restores the default
      form.reset();
      guestsField.hidden = false;
      setStatus(
        accepted
          ? `Thank you, ${first}! We can't wait to celebrate with you. `
          : `Thank you, ${first}. You'll be missed, and we appreciate you letting us know.`,
        "success"
      );
    } catch (err) {
      setStatus("Sorry, something went wrong. Please try again, or message us directly.", "error");
    } finally {
      submit.disabled = false;
    }
  });
})();
