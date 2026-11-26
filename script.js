(() => {
  document.documentElement.classList.add("js-ready");

  const revealItems = [...document.querySelectorAll("[data-sc-in]")];
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "-8% 0px -10% 0px", threshold: 0.01 });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  const eventDetails = {
    wedding: {
      title: "Wedding",
      image: "hero.png",
      alt: "An intimate candlelit wedding reception in a garden pavilion",
      number: "01",
      note: "A little wonder in every detail",
      kicker: "A celebration of two",
      heading: "A day that feels<br><em>like your beginning.</em>",
      body: "All the beauty, all the people you love, and a little room for the unexpected. A wedding day with your story in every corner.",
      moods: ["Intimate", "Romantic", "Unhurried"],
      color: "#bf9066"
    },
    birthday: {
      title: "Birthday",
      image: "birthday.png",
      alt: "Friends laughing around a candlelit birthday table",
      number: "02",
      note: "A toast to all you’ve become",
      kicker: "Another year, your way",
      heading: "More than a candle<br><em>on the cake.</em>",
      body: "A table that fills, a playlist that sounds like you, and all your favorite people under one roof. Here’s to the next lovely chapter.",
      moods: ["Joyful", "Playful", "All yours"],
      color: "#a77051"
    },
    family: {
      title: "Family gathering",
      image: "family.png",
      alt: "A family sharing dinner together at home",
      number: "03",
      note: "The best place is all together",
      kicker: "All your people, at one table",
      heading: "A little closer<br><em>around the table.</em>",
      body: "For the reunions, the rituals, and the just-because dinners that turn into the best stories. Made for being together, simply.",
      moods: ["Together", "Unfussy", "Heartfelt"],
      color: "#71806b"
    }
  };

  const occasionImage = document.querySelector("#occasion-image");
  const tabs = [...document.querySelectorAll(".occasion-tab")];
  const contactSelect = document.querySelector("#inquiry-occasion");
  let currentOccasion = "wedding";

  function selectOccasion(key) {
    const details = eventDetails[key];
    if (!details) return;
    currentOccasion = key;
    occasionImage.classList.add("is-changing");
    window.setTimeout(() => {
      occasionImage.src = details.image;
      occasionImage.alt = details.alt;
      occasionImage.classList.remove("is-changing");
    }, 160);

    document.querySelector("#occasion-number").textContent = details.number;
    document.querySelector("#occasion-note").textContent = details.note;
    document.querySelector("#occasion-kicker").textContent = details.kicker;
    document.querySelector("#occasion-name").innerHTML = details.heading;
    document.querySelector("#occasion-body").textContent = details.body;
    document.querySelector("#occasion-moods").replaceChildren(
      ...details.moods.map((mood) => {
        const chip = document.createElement("span");
        chip.textContent = mood;
        return chip;
      })
    );
    document.querySelector(".round-link").setAttribute("aria-label", `Start planning your ${details.title.toLowerCase()}`);
    document.querySelector("#selected-reminder").textContent = details.title.toLowerCase();
    document.documentElement.style.setProperty("--occasion-accent", details.color);
    contactSelect.value = details.title;

    tabs.forEach((tab) => {
      const active = tab.dataset.occasion === key;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-pressed", String(active));
    });
  }

  tabs.forEach((tab) => tab.addEventListener("click", () => selectOccasion(tab.dataset.occasion)));

  const menuToggle = document.querySelector(".menu-toggle");
  const mainNav = document.querySelector(".main-nav");
  function closeMenu() {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
    mainNav.classList.remove("is-open");
    document.body.classList.remove("menu-open");
  }
  menuToggle.addEventListener("click", () => {
    const open = menuToggle.getAttribute("aria-expanded") !== "true";
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    mainNav.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
  });
  mainNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  const hero = document.querySelector(".hero");
  const depthLayers = {
    photo: hero.querySelector(".hero-photo"),
    wash: hero.querySelector(".hero-wash"),
    flower: hero.querySelector(".hero-flower"),
    orbit: hero.querySelector(".hero-orbit")
  };
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let scrollQueued = false;
  function updateHeroDepth() {
    const rect = hero.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1, -rect.top / rect.height));
    depthLayers.photo.style.setProperty("--photo-y", `${progress * -20}px`);
    depthLayers.wash.style.setProperty("--wash-y", `${progress * -11}px`);
    depthLayers.flower.style.setProperty("--flower-y", `${progress * -33}px`);
    depthLayers.orbit.style.setProperty("--orbit-y", `${progress * -46}px`);
    scrollQueued = false;
  }
  if (!reducedMotion.matches) {
    updateHeroDepth();
    window.addEventListener("scroll", () => {
      if (!scrollQueued) {
        scrollQueued = true;
        window.requestAnimationFrame(updateHeroDepth);
      }
    }, { passive: true });

    hero.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse") return;
      const bounds = hero.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      hero.style.setProperty("--pointer-x", `${x * -11}px`);
      hero.style.setProperty("--pointer-y", `${y * -11}px`);
    });
    hero.addEventListener("pointerleave", () => {
      hero.style.setProperty("--pointer-x", "0px");
      hero.style.setProperty("--pointer-y", "0px");
    });
  }

  const inquiryForm = document.querySelector("#inquiry-form");
  inquiryForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!inquiryForm.reportValidity()) return;
    const formData = new FormData(inquiryForm);
    const subject = `A ${formData.get("occasion")} to plan`;
    const body = [
      `Hello ELORE,`,
      "",
      `My name is ${formData.get("name")}.`,
      `You can reach me at ${formData.get("email")}.`,
      `I’m planning: ${formData.get("occasion")}.`,
      "",
      formData.get("message") || "I’d love to start a conversation."
    ].join("\n");
    const note = document.querySelector("#form-note");
    note.textContent = "Your email app should open with your note ready to send. If it doesn’t, write to hello@elore.studio.";
    window.location.href = `mailto:hello@elore.studio?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
})();
