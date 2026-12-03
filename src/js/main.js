// ── Preloader: progres 0–100%, santai ~2,5 detik ─────────────────────────
const preloader = document.getElementById("preloader");
const preloaderFill = document.getElementById("preloader-fill");
const preloaderPercent = document.getElementById("preloader-percent");
if (preloader && preloaderFill && preloaderPercent) {
  const hidePreloader = () => preloader.classList.add("is-hidden");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reducedMotion) {
    if (document.readyState === "complete") hidePreloader();
    else window.addEventListener("load", hidePreloader, { once: true });
  } else {
    const duration = 2500;
    const startedAt = performance.now();
    let loaded = document.readyState === "complete";
    if (!loaded)
      window.addEventListener("load", () => (loaded = true), { once: true });

    const tick = (now) => {
      const t = Math.min((now - startedAt) / duration, 1);
      const eased =
        t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const value = Math.round(eased * 100);
      preloaderFill.style.width = value + "%";
      preloaderPercent.textContent = value;
      if (t < 1 || !loaded) return requestAnimationFrame(tick);
      hidePreloader();
    };
    requestAnimationFrame(tick);
  }
}

// ── Scroll Progress Bar ───────────────────────────────────────────────────
const progressBar = document.getElementById("scroll-progress");
if (progressBar) {
  const updateProgress = () => {
    const scrolled =
      window.scrollY /
      (document.documentElement.scrollHeight - window.innerHeight);
    progressBar.style.width = Math.min(scrolled * 100, 100) + "%";
  };
  window.addEventListener("scroll", updateProgress, { passive: true });
}

// ── Card 3D Tilt + Mouse Glow ────────────────────────────────────────────────
document.querySelectorAll(".project-card, .cert-card").forEach((card) => {
  card.addEventListener("mousemove", (e) => {
    const rect = card.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    card.style.setProperty("--mouse-x", `${x}%`);
    card.style.setProperty("--mouse-y", `${y}%`);
    // 3D tilt
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const mx = e.clientX - rect.left - cx;
    const my = e.clientY - rect.top - cy;
    // Intensitas diturunkan agar selaras gaya baru (PRD FR-P05)
    const rotX = (my / cy) * -4;
    const rotY = (mx / cx) * 4;
    card.style.transition =
      "box-shadow 0.3s ease, border-color 0.3s ease, background 0.3s";
    card.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-4px) scale(1.005)`;
  });
  card.addEventListener("mouseleave", () => {
    card.style.transition =
      "transform 0.5s cubic-bezier(0.23, 1, 0.32, 1), box-shadow 0.3s ease, border-color 0.3s ease, background 0.3s";
    card.style.transform = "";
  });
});

// ── Navbar: glassmorphism on scroll ──────────────────────────────────────
const navbar = document.getElementById("navbar");
window.addEventListener("scroll", () => {
  navbar.classList.toggle("scrolled", window.scrollY > 60);
});

// ── Mobile menu toggle ────────────────────────────────────────────────────
const menuBtn = document.getElementById("menu-btn");
const mobileMenu = document.getElementById("mobile-menu");
const iconMenu = document.getElementById("icon-menu");
const iconClose = document.getElementById("icon-close");

function setMobileMenu(open) {
  mobileMenu.classList.toggle("hidden", !open);
  mobileMenu.classList.toggle("flex", open);
  iconMenu.classList.toggle("hidden", open);
  iconClose.classList.toggle("hidden", !open);
  menuBtn.setAttribute("aria-expanded", String(open));
}

menuBtn.addEventListener("click", () => {
  setMobileMenu(mobileMenu.classList.contains("hidden"));
});

function closeMobileMenu() {
  setMobileMenu(false);
}

// Esc menutup drawer (PRD §10 Aksesibilitas)
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !mobileMenu.classList.contains("hidden"))
    closeMobileMenu();
});

// ── Active nav link on scroll ─────────────────────────────────────────────
const sections = document.querySelectorAll("section[id]");
const navLinks = document.querySelectorAll(".nav-link");

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navLinks.forEach((link) => {
          const isActive = link.getAttribute("href") === `#${entry.target.id}`;
          link.classList.toggle("active", isActive);
        });
      }
    });
  },
  { threshold: 0.35, rootMargin: "-80px 0px -45% 0px" },
);

sections.forEach((s) => sectionObserver.observe(s));
// ── Lazy Image Loading ────────────────────────────────────────────────────
(function lazyLoadImages() {
  const lazyEls = document.querySelectorAll("img[data-src], [data-bg]");
  if (!lazyEls.length) return;

  const imgObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const el = entry.target;

        if (el.tagName === "IMG") {
          el.src = el.dataset.src;
          if (el.dataset.srcset) el.srcset = el.dataset.srcset;
          el.addEventListener(
            "load",
            () => {
              el.classList.add("lazy-loaded");
              el.closest(".lazy-skeleton")?.classList.add(
                "lazy-skeleton--done",
              );
            },
            { once: true },
          );
          el.addEventListener("error", () => el.classList.add("lazy-error"), {
            once: true,
          });
        } else if (el.dataset.bg) {
          const img = new Image();
          img.onload = () => {
            el.style.backgroundImage = `url('${el.dataset.bg}')`;
            el.classList.add("lazy-loaded");
          };
          img.src = el.dataset.bg;
        }

        observer.unobserve(el);
      });
    },
    { rootMargin: "200px 0px" },
  );

  lazyEls.forEach((el) => imgObserver.observe(el));
})();
// ── Reveal on scroll (staggered siblings) ────────────────────────────────
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      const siblings = Array.from(
        entry.target.parentElement.querySelectorAll(".reveal:not(.visible)"),
      );
      const idx = siblings.indexOf(entry.target);
      entry.target.style.transitionDelay = `${idx * 90}ms`;
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.12 },
);

document
  .querySelectorAll(".reveal")
  .forEach((el) => revealObserver.observe(el));

// ── Skill bar: isi sekali saat masuk viewport (PRD FR-S03) ────────────────
(() => {
  const fills = document.querySelectorAll(".progress-fill[data-value]");
  if (!fills.length) return;

  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.dataset.filled = "true";
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.4 },
  );

  fills.forEach((el) => obs.observe(el));
})();

// ── Card Pagination (projects + certificates) ─────────────────────────────
function initCardPagination({
  gridId,
  paginationId,
  pagesId,
  prevId,
  nextId,
  cardSelector,
  label,
}) {
  const grid = document.getElementById(gridId);
  const pagination = document.getElementById(paginationId);
  const pages = document.getElementById(pagesId);
  const previous = document.getElementById(prevId);
  const next = document.getElementById(nextId);
  if (!grid || !pagination || !pages || !previous || !next) return;

  const cards = Array.from(grid.querySelectorAll(cardSelector));
  const perPage = 6;
  const pageCount = Math.ceil(cards.length / perPage);
  let currentPage = 1;

  // Nomor 01–06 per halaman (FR-P02), dipakai kartu proyek lewat ::before
  const numberCards = (firstCard) =>
    cards.forEach((card, index) => {
      if (gridId === "projects-grid")
        card.dataset.num = String(index - firstCard + 1).padStart(2, "0");
    });

  if (pageCount <= 1) {
    pagination.hidden = true;
    numberCards(0);
    return;
  }

  function renderPage(page) {
    currentPage = page;
    const firstCard = (currentPage - 1) * perPage;
    numberCards(firstCard);

    cards.forEach((card, index) => {
      const isVisible = index >= firstCard && index < firstCard + perPage;
      card.hidden = !isVisible;
      card.classList.toggle("visible", isVisible);
      card.style.transitionDelay = isVisible
        ? `${(index - firstCard) * 90}ms`
        : "";
    });

    previous.disabled = currentPage === 1;
    next.disabled = currentPage === pageCount;
    pages.replaceChildren();

    for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "pagination-page";
      button.textContent = pageNumber;
      button.setAttribute("aria-label", `Go to ${label} page ${pageNumber}`);
      if (pageNumber === currentPage) {
        button.setAttribute("aria-current", "page");
      }
      button.addEventListener("click", () => {
        renderPage(pageNumber);
        grid.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      pages.append(button);
    }
  }

  previous.addEventListener("click", () => {
    if (currentPage > 1) renderPage(currentPage - 1);
  });
  next.addEventListener("click", () => {
    if (currentPage < pageCount) {
      renderPage(currentPage + 1);
      grid.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  renderPage(currentPage);
}

initCardPagination({
  gridId: "projects-grid",
  paginationId: "projects-pagination",
  pagesId: "projects-pages",
  prevId: "projects-prev",
  nextId: "projects-next",
  cardSelector: ".project-card",
  label: "project",
});

initCardPagination({
  gridId: "certs-grid",
  paginationId: "certs-pagination",
  pagesId: "certs-pages",
  prevId: "certs-prev",
  nextId: "certs-next",
  cardSelector: ".cert-card",
  label: "certificate",
});

// ── Typing animation ──────────────────────────────────────────────────────
const typedEl = document.getElementById("typed-text");
const roles = [
  "Full Stack Developer",
  "Frontend Developer",
  "Backend Developer",
];

let roleIdx = 0,
  charIdx = 0,
  deleting = false;

function typeLoop() {
  const current = roles[roleIdx];
  typedEl.textContent = deleting
    ? current.slice(0, --charIdx)
    : current.slice(0, ++charIdx);

  let delay = deleting ? 55 : 95;

  if (!deleting && charIdx === current.length) {
    delay = 2000;
    deleting = true;
  } else if (deleting && charIdx === 0) {
    deleting = false;
    roleIdx = (roleIdx + 1) % roles.length;
    delay = 400;
  }

  setTimeout(typeLoop, delay);
}

typeLoop();

// ── Contact form ──────────────────────────────────────────────────────────
const contactForm = document.getElementById("contact-form");
if (contactForm) {
  contactForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const nameEl = document.getElementById("cf-name");
    const emailEl = document.getElementById("cf-email");
    const messageEl = document.getElementById("cf-message");
    const errName = document.getElementById("err-name");
    const errEmail = document.getElementById("err-email");
    const errMsg = document.getElementById("err-message");
    const toast = document.getElementById("cf-toast");
    const btnText = document.getElementById("cf-btn-text");
    const btnIcon = document.getElementById("cf-btn-icon");
    const spinner = document.getElementById("cf-spinner");

    // Clear previous errors
    [nameEl, emailEl, messageEl].forEach((el) =>
      el.classList.remove("input-error"),
    );
    [errName, errEmail, errMsg].forEach((el) => (el.textContent = ""));
    toast.className = "cf-toast hidden";

    let valid = true;
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!nameEl.value.trim()) {
      errName.textContent = "Name is required.";
      nameEl.classList.add("input-error");
      valid = false;
    }
    if (!emailEl.value.trim() || !emailRe.test(emailEl.value.trim())) {
      errEmail.textContent = "Please enter a valid email.";
      emailEl.classList.add("input-error");
      valid = false;
    }
    if (!messageEl.value.trim()) {
      errMsg.textContent = "Message is required.";
      messageEl.classList.add("input-error");
      valid = false;
    }

    if (!valid) return;

    // Loading state
    btnText.textContent = "Sending…";
    btnIcon.classList.add("hidden");
    spinner.classList.remove("hidden");
    document.getElementById("cf-submit").disabled = true;

    try {
      const subjectEl = document.getElementById("cf-subject");
      const payload = {
        name: nameEl.value.trim(),
        email: emailEl.value.trim(),
        subject: subjectEl ? subjectEl.value.trim() : "",
        message: messageEl.value.trim(),
      };
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      let data = {};
      try {
        data = await res.json();
      } catch {
        throw new Error("Server error. Please try again later.");
      }

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      // Success: show the email-sent panel
      contactForm.reset();
      if (typeof window.showEmailSentPanel === "function") {
        window.showEmailSentPanel(payload.email, payload);
      } else {
        toast.textContent = "✓ Message sent! I'll get back to you soon.";
        toast.className = "cf-toast toast-success";
      }
    } catch (err) {
      toast.textContent =
        "✗ " + (err.message || "Failed to send. Please try again.");
      toast.className = "cf-toast toast-error";
    } finally {
      btnText.textContent = "Send Message";
      btnIcon.classList.remove("hidden");
      spinner.classList.add("hidden");
      document.getElementById("cf-submit").disabled = false;
    }

    setTimeout(() => {
      toast.className = "cf-toast hidden";
    }, 5000);
  });
}

// ── Email Sent Panel (Resend feature) ────────────────────────────────────────
(function initEmailSentPanel() {
  const panel = document.getElementById("email-sent-panel");
  if (!panel) return;

  const form = document.getElementById("contact-form");
  const resendBtn = document.getElementById("esp-resend-btn");
  const ringFill = document.getElementById("esp-ring-fill");
  const ringPhase = document.getElementById("esp-ring-phase");
  const refreshIcon = document.getElementById("esp-refresh-icon");
  const countdownNum = document.getElementById("esp-countdown-num");
  const resendLabel = document.getElementById("esp-resend-label");
  const backBtn = document.getElementById("esp-back-btn");
  const emailDisplay = document.getElementById("esp-email-display");
  const espFeedback = document.getElementById("esp-feedback");

  const CIRC = 69.12; // 2π × 11  (SVG r=11)
  const TOTAL = 60; // seconds
  let timer = null;
  let lastPayload = null;

  function setLabel(html) {
    resendLabel.innerHTML = html;
  }

  function updateRing(elapsed) {
    const offset = ((elapsed / TOTAL) * CIRC).toFixed(2);
    ringFill.style.strokeDashoffset = offset;
    const rem = TOTAL - elapsed;
    countdownNum.textContent = rem;
    setLabel(`Resend in <b style="color:#a78bfa">${rem}</b>s`);
  }

  function startCountdown() {
    clearInterval(timer);
    let elapsed = 0;
    resendBtn.disabled = true;
    resendBtn.classList.remove("esp-resend-active", "esp-resend-sending");
    ringPhase.classList.remove("hidden");
    refreshIcon.classList.add("hidden");
    updateRing(0);

    timer = setInterval(() => {
      elapsed++;
      if (elapsed >= TOTAL) {
        clearInterval(timer);
        resendBtn.disabled = false;
        resendBtn.classList.add("esp-resend-active");
        ringPhase.classList.add("hidden");
        refreshIcon.classList.remove("hidden");
        setLabel("Resend Email");
      } else {
        updateRing(elapsed);
      }
    }, 1000);
  }

  function showFeedback(msg, type) {
    espFeedback.textContent = msg;
    espFeedback.className = `esp-feedback esp-feedback--${type}`;
    setTimeout(() => {
      espFeedback.className = "esp-feedback hidden";
    }, 4500);
  }

  // Called from the contact form success handler
  window.showEmailSentPanel = function (email, payload) {
    lastPayload = payload;
    emailDisplay.textContent = email;
    form.classList.add("hidden");
    panel.classList.remove("hidden");
    // Re-trigger entrance animation
    panel.classList.remove("esp-animate");
    void panel.offsetWidth;
    panel.classList.add("esp-animate");
    startCountdown();
  };

  backBtn.addEventListener("click", () => {
    clearInterval(timer);
    panel.classList.add("hidden");
    form.classList.remove("hidden");
  });

  resendBtn.addEventListener("click", async () => {
    if (resendBtn.disabled || !lastPayload) return;
    resendBtn.disabled = true;
    resendBtn.classList.remove("esp-resend-active");
    resendBtn.classList.add("esp-resend-sending");
    refreshIcon.classList.add("esp-spin");
    setLabel("Sending…");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(lastPayload),
      });
      let data = {};
      try { data = await res.json(); } catch { throw new Error("Server error. Please try again."); }
      if (!res.ok) throw new Error(data.error || "Failed to resend.");
      showFeedback("✓ Email resent successfully!", "success");
    } catch (err) {
      showFeedback("✗ " + (err.message || "Failed to resend."), "error");
    } finally {
      refreshIcon.classList.remove("esp-spin");
      startCountdown();
    }
  });
})();

// ── Particle Stars ──────────────────────────────────────────────────────────
(function initParticles() {
  const canvas = document.getElementById("particles-canvas");
  if (!canvas) return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  const ctx = canvas.getContext("2d");
  let particles = [];
  let running = true;
  let inView = true;
  let animating = false;

  function resize() {
    const width = canvas.offsetWidth;
    const height = canvas.offsetHeight;
    canvas.width = width;
    canvas.height = height;
  }

  function createParticles() {
    particles = [];
    const count = Math.floor((canvas.width * canvas.height) / 22000);
    const colors = ["#a78bfa", "#c084fc", "#67e8f9", "#c4b5fd"];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.5 + 0.2,
        vx: (Math.random() - 0.5) * 0.14,
        vy: (Math.random() - 0.5) * 0.14,
        alpha: Math.random() * 0.5 + 0.1,
        alphaDir: Math.random() > 0.5 ? 1 : -1,
        alphaSpeed: Math.random() * 0.004 + 0.001,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }
  }

  function animate() {
    if (!running || !inView) {
      animating = false;
      return;
    }
    animating = true;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.alpha += p.alphaDir * p.alphaSpeed;
      if (p.alpha <= 0.05 || p.alpha >= 0.65) p.alphaDir *= -1;
      if (p.x < 0) p.x = canvas.width;
      if (p.x > canvas.width) p.x = 0;
      if (p.y < 0) p.y = canvas.height;
      if (p.y > canvas.height) p.y = 0;
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(animate);
  }

  if (window.IntersectionObserver) {
    new IntersectionObserver(
      (entries) => {
        inView = entries[0].isIntersecting;
        if (inView && !animating) animate();
      },
      { rootMargin: "100px" },
    ).observe(canvas);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      running = false;
    } else {
      running = true;
      animate();
    }
  });

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      resize();
      createParticles();
    }, 200);
  });

  resize();
  createParticles();
  animate();
})();

// ── Hero Photo Swing Animation ─────────────────────────────────────────────
(function initHeroSwing() {
  const heroWrap = document.querySelector(".hero-photo-wrap");
  if (!heroWrap) return;

  heroWrap.addEventListener("click", () => {
    if (!heroWrap.classList.contains("swinging")) {
      heroWrap.classList.add("swinging");
      setTimeout(() => {
        heroWrap.classList.remove("swinging");
      }, 2000);
    }
  });
})();

// ── Magnetic Buttons ───────────────────────────────────────────────────────
document.querySelectorAll(".btn-primary, .btn-outline").forEach((btn) => {
  btn.addEventListener("mousemove", (e) => {
    const r = btn.getBoundingClientRect();
    const x = e.clientX - r.left - r.width / 2;
    const y = e.clientY - r.top - r.height / 2;
    btn.style.transform = `translate(${x * 0.22}px, ${y * 0.38}px) translateY(-3px)`;
    btn.style.transition = "transform 0.1s ease";
  });
  btn.addEventListener("mouseleave", () => {
    btn.style.transform = "";
    btn.style.transition =
      "transform 0.55s cubic-bezier(0.23, 1, 0.32, 1), box-shadow 0.3s, background 0.3s";
  });
});

// ── Certificate Card Carousel ─────────────────────────────────────────────────
function slideCert(btn, dir) {
  const thumb = btn.closest(".cert-thumb");
  const slides = thumb.querySelectorAll(".cert-slide");
  const dots = thumb.querySelectorAll(".cert-dot");
  if (slides.length < 2) return;

  let current = Array.from(slides).findIndex(
    (s) => !s.classList.contains("opacity-0"),
  );
  slides[current].classList.add("opacity-0");
  slides[current].classList.remove("opacity-100");
  if (dots[current]) {
    dots[current].classList.remove("bg-white");
    dots[current].classList.add("bg-white/40");
  }

  let next = (current + dir + slides.length) % slides.length;
  slides[next].classList.remove("opacity-0");
  slides[next].classList.add("opacity-100");
  if (dots[next]) {
    dots[next].classList.remove("bg-white/40");
    dots[next].classList.add("bg-white");
  }
}

// ── Certificate Lightbox ──────────────────────────────────────────────────────
let certModalImages = [];
let certModalAlts = [];
let certModalIndex = 0;
let certModalTrigger = null;

// Give every open button a name that includes its certificate.
document.querySelectorAll(".cert-card").forEach((card) => {
  const title = card.querySelector(".cert-title")?.textContent.trim();
  const btn = card.querySelector(".cert-overlay button");
  if (btn && title) btn.setAttribute("aria-label", `Lihat sertifikat: ${title}`);
});

function openCertModal(card) {
  const modal = document.getElementById("cert-modal");
  const modalImg = document.getElementById("cert-modal-img");
  const prevBtn = document.getElementById("cert-modal-prev");
  const nextBtn = document.getElementById("cert-modal-next");
  const dotsWrap = document.getElementById("cert-modal-dots");
  const slides = Array.from(card.querySelectorAll(".cert-slide"));
  const fallbackAlt = slides[0]?.alt || "Certificate";

  // Check if card has multiple images
  const imagesAttr = card.getAttribute("data-cert-images");
  if (imagesAttr) {
    certModalImages = JSON.parse(imagesAttr);
  } else {
    const img = card.querySelector(".cert-thumb img");
    certModalImages = img ? [img.src] : [];
  }

  if (!certModalImages.length) return;
  certModalIndex = 0;
  certModalAlts = certModalImages.map((_, i) => slides[i]?.alt || fallbackAlt);
  certModalTrigger = document.activeElement;

  modalImg.src = certModalImages[0];
  modalImg.alt = certModalAlts[0];

  // Show/hide nav for multi-image
  if (certModalImages.length > 1) {
    prevBtn.classList.remove("hidden");
    prevBtn.classList.add("flex");
    nextBtn.classList.remove("hidden");
    nextBtn.classList.add("flex");
    dotsWrap.classList.remove("hidden");
    dotsWrap.classList.add("flex");
    dotsWrap.innerHTML = certModalImages
      .map(
        (_, i) =>
          `<button type="button" aria-label="Sertifikat ${i + 1}" class="w-2.5 h-2.5 rounded-full transition-all cursor-pointer ${i === 0 ? "bg-white" : "bg-white/40"}" onclick="event.stopPropagation(); goModalCert(${i})"></button>`,
      )
      .join("");
  } else {
    prevBtn.classList.add("hidden");
    prevBtn.classList.remove("flex");
    nextBtn.classList.add("hidden");
    nextBtn.classList.remove("flex");
    dotsWrap.classList.add("hidden");
    dotsWrap.classList.remove("flex");
  }

  modal.setAttribute("aria-hidden", "false");
  modal.classList.add("active");
  document.body.style.overflow = "hidden";
  modal.querySelector(".cert-modal-close")?.focus();
}

function slideModalCert(dir) {
  if (certModalImages.length < 2) return;
  certModalIndex =
    (certModalIndex + dir + certModalImages.length) % certModalImages.length;
  updateModalCert();
}

function goModalCert(idx) {
  certModalIndex = idx;
  updateModalCert();
}

function updateModalCert() {
  const modalImg = document.getElementById("cert-modal-img");
  const dotsWrap = document.getElementById("cert-modal-dots");
  modalImg.src = certModalImages[certModalIndex];
  modalImg.alt = certModalAlts[certModalIndex] || "Certificate";
  dotsWrap.querySelectorAll("button").forEach((dot, i) => {
    dot.classList.toggle("bg-white", i === certModalIndex);
    dot.classList.toggle("bg-white/40", i !== certModalIndex);
  });
}

function closeCertModal(e, force) {
  if (force || e.target === document.getElementById("cert-modal")) {
    const modal = document.getElementById("cert-modal");
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    certModalTrigger?.focus?.();
    certModalTrigger = null;
  }
}

document.addEventListener("keydown", (e) => {
  const modal = document.getElementById("cert-modal");
  if (!modal || !modal.classList.contains("active")) return;
  if (e.key === "Escape") {
    closeCertModal(null, true);
  } else if (e.key === "ArrowLeft") {
    slideModalCert(-1);
  } else if (e.key === "ArrowRight") {
    slideModalCert(1);
  } else if (e.key === "Tab") {
    const focusable = Array.from(
      modal.querySelectorAll("button, [href], [tabindex]:not([tabindex='-1'])"),
    ).filter((el) => el.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
});
