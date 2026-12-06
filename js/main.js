/* ==========================================================================
   BLACKROC AGENCY • INTERACTIVE BEHAVIOURS & NAVIGATION (js/main.js)
   ========================================================================== */
document.addEventListener("DOMContentLoaded", function () {

  // Clean URL bar display over HTTP/HTTPS (never show .html)
  if (window.location.protocol.startsWith("http") && window.history && typeof window.history.replaceState === "function") {
    const p = window.location.pathname;
    if (/\.html$/i.test(p)) {
      const cleaned = p.replace(/\/index\.html$/i, "/").replace(/\.html$/i, "");
      window.history.replaceState(null, "", cleaned + window.location.search + window.location.hash);
    }
  }

  const header = document.getElementById("main-header");
  const navBar = document.getElementById("header-nav-bar");

  // Header transparent at top -> solid color once scrolled
  function updateHeaderScrollState() {
    if (!header) return;
    if (window.scrollY > 40) {
      header.classList.add("is-scrolled");
    } else {
      header.classList.remove("is-scrolled");
    }
  }
  updateHeaderScrollState();
  window.addEventListener("scroll", updateHeaderScrollState, { passive: true });

  // --------------------------------------------------------------------------
  // 1. HEADER DESKTOP MEGA MENUS (Services & Industries: Hover + Click)
  // --------------------------------------------------------------------------
  const btnServices = document.getElementById("header-btn-services");
  const btnIndustries = document.getElementById("header-btn-industries");
  const panelServices = document.getElementById("services-mega-menu");
  const panelIndustries = document.getElementById("industries-mega-menu");
  let closeTimer = null;
  let activeMenu = null;
  let openedVia = null;
  let openedAt = 0;

  function closeMegaMenus() {
    clearTimeout(closeTimer);
    activeMenu = null;
    openedVia = null;
    if (header) header.classList.remove("menu-open");
    if (btnServices) {
      btnServices.setAttribute("aria-expanded", "false");
      btnServices.classList.remove("is-active");
    }
    if (btnIndustries) {
      btnIndustries.setAttribute("aria-expanded", "false");
      btnIndustries.classList.remove("is-active");
    }
    if (panelServices) panelServices.classList.add("hidden");
    if (panelIndustries) panelIndustries.classList.add("hidden");
  }

  function openMegaMenu(which, via) {
    clearTimeout(closeTimer);
    const alreadySame = activeMenu === which;
    activeMenu = which;
    openedVia = via || "click";
    if (!alreadySame) openedAt = Date.now();

    if (which === "services" && panelServices && btnServices) {
      if (panelIndustries) panelIndustries.classList.add("hidden");
      if (btnIndustries) {
        btnIndustries.setAttribute("aria-expanded", "false");
        btnIndustries.classList.remove("is-active");
      }
      panelServices.classList.remove("hidden");
      btnServices.setAttribute("aria-expanded", "true");
      btnServices.classList.add("is-active");
      if (header) header.classList.add("menu-open");
    } else if (which === "industries" && panelIndustries && btnIndustries) {
      if (panelServices) panelServices.classList.add("hidden");
      if (btnServices) {
        btnServices.setAttribute("aria-expanded", "false");
        btnServices.classList.remove("is-active");
      }
      panelIndustries.classList.remove("hidden");
      btnIndustries.setAttribute("aria-expanded", "true");
      btnIndustries.classList.add("is-active");
      if (header) header.classList.add("menu-open");
    }
  }

  function scheduleClose() {
    clearTimeout(closeTimer);
    if (openedVia === "click") return;
    closeTimer = setTimeout(closeMegaMenus, 180);
  }

  function handleTriggerClick(which) {
    const isSameOpen = activeMenu === which;
    // Prevent mouseenter + click from immediately closing what hover just opened
    if (isSameOpen && openedVia === "hover" && Date.now() - openedAt < 800) {
      openedVia = "click";
      clearTimeout(closeTimer);
      return;
    }
    if (isSameOpen) {
      closeMegaMenus();
    } else {
      openMegaMenu(which, "click");
    }
  }

  if (btnServices && panelServices) {
    btnServices.addEventListener("mouseenter", () => {
      if (window.innerWidth >= 1024 && openedVia !== "click") openMegaMenu("services", "hover");
    });
    btnServices.addEventListener("mouseleave", () => {
      if (window.innerWidth >= 1024) scheduleClose();
    });
    btnServices.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      handleTriggerClick("services");
    });
    panelServices.addEventListener("mouseenter", () => clearTimeout(closeTimer));
    panelServices.addEventListener("mouseleave", () => {
      if (window.innerWidth >= 1024) scheduleClose();
    });
    panelServices.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => closeMegaMenus());
    });
  }

  if (btnIndustries && panelIndustries) {
    btnIndustries.addEventListener("mouseenter", () => {
      if (window.innerWidth >= 1024 && openedVia !== "click") openMegaMenu("industries", "hover");
    });
    btnIndustries.addEventListener("mouseleave", () => {
      if (window.innerWidth >= 1024) scheduleClose();
    });
    btnIndustries.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      handleTriggerClick("industries");
    });
    panelIndustries.addEventListener("mouseenter", () => clearTimeout(closeTimer));
    panelIndustries.addEventListener("mouseleave", () => {
      if (window.innerWidth >= 1024) scheduleClose();
    });
    panelIndustries.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => closeMegaMenus());
    });
  }

  document.addEventListener("click", (e) => {
    if (header && !header.contains(e.target)) {
      closeMegaMenus();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeMegaMenus();
      closeMobileDrawer();
    }
  });

  // --------------------------------------------------------------------------
  // 2. MOBILE NAVIGATION DRAWER
  // --------------------------------------------------------------------------
  const mobileBtn = document.getElementById("mobile-menu-btn");
  const mobileDrawer = document.getElementById("mobile-menu-drawer");
  const mobileClose = document.getElementById("mobile-menu-close");
  const hamburgerIcon = document.getElementById("hamburger-icon");
  const closeIcon = document.getElementById("close-icon");

  function openMobileDrawer(e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    if (!mobileDrawer) return;
    closeMegaMenus();
    mobileDrawer.classList.remove("hidden");
    mobileDrawer.style.display = "flex";
    requestAnimationFrame(() => {
      mobileDrawer.classList.add("is-open");
    });
    mobileDrawer.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (mobileBtn) mobileBtn.setAttribute("aria-expanded", "true");
    if (hamburgerIcon) hamburgerIcon.classList.add("hidden");
    if (closeIcon) closeIcon.classList.remove("hidden");
  }

  function closeMobileDrawer() {
    if (!mobileDrawer) return;
    mobileDrawer.classList.remove("is-open");
    mobileDrawer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (mobileBtn) mobileBtn.setAttribute("aria-expanded", "false");
    if (hamburgerIcon) hamburgerIcon.classList.remove("hidden");
    if (closeIcon) closeIcon.classList.add("hidden");
  }

  if (mobileBtn) {
    mobileBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (mobileDrawer && !mobileDrawer.classList.contains("is-open")) {
        openMobileDrawer();
      } else {
        closeMobileDrawer();
      }
    });
  }
  if (mobileClose) mobileClose.addEventListener("click", closeMobileDrawer);
  if (mobileDrawer) {
    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMobileDrawer);
    });
  }

  // Smooth Anchor Scrolling with Fixed Header Offset
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      const targetId = this.getAttribute("href");
      if (!targetId || targetId === "#") return;
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        const hdrH = header ? header.offsetHeight : 76;
        const y = targetEl.getBoundingClientRect().top + window.scrollY - hdrH - 12;
        window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
      }
    });
  });

  // --------------------------------------------------------------------------
  // 3. HERO VIDEO SAFE AUTOPLAY RESUME
  // --------------------------------------------------------------------------
  const heroVideo = document.getElementById("hero-bg-video");
  if (heroVideo && typeof heroVideo.play === "function") {
    heroVideo.muted = true;
    heroVideo.play().catch(() => { });
  }

  // --------------------------------------------------------------------------
  // 4. SERVICES SECTION DUAL-COLUMN & MOBILE ACCORDION
  // --------------------------------------------------------------------------
  const serviceItems = Array.from(document.querySelectorAll("#services .service-accordion-item"));
  const stageImgs = Array.from(document.querySelectorAll("#services .lg\\:sticky img"));

  function activateServiceIndex(activeIdx) {
    serviceItems.forEach((item, idx) => {
      const open = idx === activeIdx;
      const btn = item.querySelector("button[aria-expanded]");
      const grids = Array.from(item.querySelectorAll(":scope > div.grid"));

      if (btn) {
        btn.setAttribute("aria-expanded", open ? "true" : "false");
        btn.classList.toggle("text-[#0058FF]", open);
        btn.classList.toggle("text-black", false);
        btn.classList.toggle("text-black/35", !open);
      }
      grids.forEach((g) => {
        g.classList.toggle("grid-rows-[1fr]", open);
        g.classList.toggle("grid-rows-[0fr]", !open);
        if (!g.classList.contains("lg:hidden")) {
          g.classList.toggle("opacity-100", open);
          g.classList.toggle("opacity-0", !open);
        }
      });
    });

    stageImgs.forEach((img, idx) => {
      const active = idx === activeIdx;
      img.style.zIndex = active ? "10" : "1";
      img.classList.toggle("translate-y-0", active);
      img.classList.toggle("opacity-100", active);
      img.classList.toggle("translate-y-full", !active);
      img.classList.toggle("opacity-0", !active);
    });
  }

  if (serviceItems.length) {
    serviceItems.forEach((item, idx) => {
      const btn = item.querySelector("button[aria-expanded]");
      if (btn) {
        btn.addEventListener("click", () => activateServiceIndex(idx));
      }
    });
    activateServiceIndex(0);
  }

  // --------------------------------------------------------------------------
  // 5. INDUSTRIES EXPANDABLE VIEWPORT / HOVER INTERACTION
  // --------------------------------------------------------------------------
  const industryCards = Array.from(document.querySelectorAll(".industry-card"));
  if ("IntersectionObserver" in window && industryCards.length) {
    const indObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.45) {
            industryCards.forEach((c) => c.classList.remove("is-active"));
            entry.target.classList.add("is-active");
          }
        });
      },
      { threshold: [0.45], rootMargin: "-15% 0px -15% 0px" }
    );
    industryCards.forEach((c) => indObs.observe(c));
  }

  // --------------------------------------------------------------------------
  // 6. WHY BLACKROC & INSIGHTS INTERACTIVE SLIDERS
  // --------------------------------------------------------------------------
  const whyTrack = document.getElementById("why-carousel") || document.querySelector(".why-carousel-track");
  const whyPrev = document.getElementById("why-prev-btn") || document.querySelector(".why-prev");
  const whyNext = document.getElementById("why-next-btn") || document.querySelector(".why-next");
  if (whyTrack) {
    const whyStep = () => {
      const card = whyTrack.querySelector(".why-card");
      return card ? card.getBoundingClientRect().width + 20 : Math.max(280, whyTrack.clientWidth * 0.78);
    };
    const syncWhyBtns = () => {
      const maxScroll = Math.max(0, whyTrack.scrollWidth - whyTrack.clientWidth - 4);
      if (whyPrev) whyPrev.disabled = whyTrack.scrollLeft <= 4;
      if (whyNext) whyNext.disabled = whyTrack.scrollLeft >= maxScroll;
    };
    if (whyPrev) whyPrev.addEventListener("click", (e) => {
      e.preventDefault();
      whyTrack.scrollBy({ left: -whyStep(), behavior: "smooth" });
    });
    if (whyNext) whyNext.addEventListener("click", (e) => {
      e.preventDefault();
      whyTrack.scrollBy({ left: whyStep(), behavior: "smooth" });
    });
    whyTrack.addEventListener("scroll", syncWhyBtns, { passive: true });
    syncWhyBtns();
  }

  const insTrack = document.getElementById("insights-track");
  const insPrev = document.querySelector("#insights .insights-prev");
  const insNext = document.querySelector("#insights .insights-next");
  const insDots = Array.from(document.querySelectorAll("#insights .insights-dot"));
  const insSlides = insTrack ? Array.from(insTrack.querySelectorAll(".insights-slide")) : [];
  let insIdx = 0;

  function getVisibleCount() {
    if (window.innerWidth >= 1024) return 3;
    if (window.innerWidth >= 640) return 2;
    return 1;
  }

  function updateInsightsSlider(targetIdx) {
    if (!insTrack || insSlides.length === 0) return;
    const visible = getVisibleCount();
    const maxIdx = Math.max(0, insSlides.length - visible);
    insIdx = Math.max(0, Math.min(targetIdx, maxIdx));

    // Exact pixel step measured directly from live DOM slides
    const stepPx = insSlides.length > 1
      ? (insSlides[1].offsetLeft - insSlides[0].offsetLeft)
      : (insSlides[0].getBoundingClientRect().width + 20);

    insTrack.style.transform = `translate3d(-${Math.round(insIdx * stepPx)}px, 0, 0)`;

    insDots.forEach((dot, i) => {
      const showDot = i <= maxIdx;
      dot.style.display = showDot ? "inline-block" : "none";
      const isAct = i === insIdx;
      dot.classList.toggle("active", isAct);
      dot.setAttribute("aria-pressed", isAct ? "true" : "false");
    });

    if (insPrev) insPrev.disabled = insIdx === 0;
    if (insNext) insNext.disabled = insIdx >= maxIdx;
  }

  if (insTrack && insSlides.length) {
    if (insPrev) insPrev.addEventListener("click", () => updateInsightsSlider(insIdx - 1));
    if (insNext) insNext.addEventListener("click", () => updateInsightsSlider(insIdx + 1));
    insDots.forEach((dot, i) => {
      dot.addEventListener("click", () => updateInsightsSlider(i));
    });

    // Touch swipe support for mobile & tablet
    let startX = 0;
    insTrack.addEventListener("touchstart", (e) => {
      startX = e.touches[0].clientX;
    }, { passive: true });
    insTrack.addEventListener("touchend", (e) => {
      const diffX = startX - e.changedTouches[0].clientX;
      if (Math.abs(diffX) > 45) {
        updateInsightsSlider(diffX > 0 ? insIdx + 1 : insIdx - 1);
      }
    }, { passive: true });

    window.addEventListener("resize", () => updateInsightsSlider(insIdx));
    updateInsightsSlider(0);
  }

  // --------------------------------------------------------------------------
  // 7. REVIEWS EXPAND / COLLAPSE ("Read more" / "Show less")
  // --------------------------------------------------------------------------
  document.querySelectorAll(".review-toggle-btn").forEach((btn) => {
    btn.addEventListener("click", function () {
      const card = this.closest(".review-card") || this.parentElement;
      if (!card) return;
      const expanded = card.classList.toggle("is-expanded");
      const labelEl = this.querySelector("span") || this;
      if (labelEl) labelEl.textContent = expanded ? "Show less" : "Read more";
    });
  });

  // --------------------------------------------------------------------------
  // 8. FAQ SMOOTH ACCORDION
  // --------------------------------------------------------------------------
  const faqTriggers = Array.from(document.querySelectorAll(".faq-trigger"));
  faqTriggers.forEach((trig) => {
    trig.addEventListener("click", () => {
      const item = trig.closest(".faq-item");
      const panelId = trig.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : (item ? item.querySelector(".faq-panel") : null);
      if (!panel) return;

      const isCurrentlyOpen = trig.getAttribute("aria-expanded") === "true";

      // Close others for crisp single-open accordion
      faqTriggers.forEach((other) => {
        if (other !== trig) {
          other.setAttribute("aria-expanded", "false");
          const oItem = other.closest(".faq-item");
          if (oItem) oItem.classList.remove("is-open");
          const oPanelId = other.getAttribute("aria-controls");
          const oPanel = oPanelId ? document.getElementById(oPanelId) : (oItem ? oItem.querySelector(".faq-panel") : null);
          if (oPanel) oPanel.classList.remove("is-open");
          const oIcon = other.querySelector(".faq-icon-wrap");
          if (oIcon) {
            oIcon.classList.remove("bg-[#0058FF]");
            oIcon.classList.add("bg-black");
            const oSvg = oIcon.querySelector("svg");
            if (oSvg) oSvg.classList.remove("rotate-45");
          }
        }
      });

      const nextOpen = !isCurrentlyOpen;
      trig.setAttribute("aria-expanded", nextOpen ? "true" : "false");
      if (item) item.classList.toggle("is-open", nextOpen);
      panel.classList.toggle("is-open", nextOpen);

      const icon = trig.querySelector(".faq-icon-wrap");
      if (icon) {
        icon.classList.toggle("bg-[#0058FF]", nextOpen);
        icon.classList.toggle("bg-black", !nextOpen);
        const svg = icon.querySelector("svg");
        if (svg) svg.classList.toggle("rotate-45", nextOpen);
      }
    });
  });

  // --------------------------------------------------------------------------
  // 9. FOOTER RESPONSIVE ACCORDIONS (Desktop Open, Mobile Collapsed Initially)
  // --------------------------------------------------------------------------
  const footerAccs = Array.from(document.querySelectorAll("footer#blackroc-footer .footer-acc"));
  let lastIsDesktop = null;

  function syncFooterAccordions() {
    const isDesktop = window.innerWidth >= 1024;
    if (isDesktop === lastIsDesktop) return;
    lastIsDesktop = isDesktop;
    footerAccs.forEach((det) => {
      if (isDesktop) {
        det.setAttribute("open", "");
      } else {
        det.removeAttribute("open");
      }
    });
  }
  syncFooterAccordions();
  window.addEventListener("resize", syncFooterAccordions);

  // Prevent collapsing columns on desktop clicks
  footerAccs.forEach((det) => {
    const sum = det.querySelector("summary");
    if (sum) {
      sum.addEventListener("click", (e) => {
        if (window.innerWidth >= 1024) {
          e.preventDefault();
          det.setAttribute("open", "");
        }
      });
    }
  });

  // --------------------------------------------------------------------------
  // 10. COPY CONTACT BUTTONS & CONTACT FORM FEEDBACK
  // --------------------------------------------------------------------------
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      const text = this.getAttribute("data-copy");
      if (text && navigator.clipboard) {
        navigator.clipboard.writeText(text).then(() => {
          const orig = this.textContent;
          this.textContent = "Copied!";
          this.style.backgroundColor = "#0058FF";
          this.style.color = "#ffffff";
          setTimeout(() => {
            this.textContent = orig;
            this.style.backgroundColor = "";
            this.style.color = "";
          }, 2000);
        });
      }
    });
  });

  async function sendBlackrocMail(payload, btnEl) {
    const origText = btnEl ? btnEl.textContent : "";
    if (btnEl) {
      btnEl.disabled = true;
      btnEl.style.opacity = "0.7";
    }
    try {
      const res = await fetch("send-mail.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        throw new Error(json.message || "Delivery failed");
      }
      return { ok: true, message: json.message };
    } catch (err) {
      return { ok: false, message: err.message || "Please email info@blackrocagency.co.uk or call +44 7337 135036." };
    } finally {
      if (btnEl) {
        btnEl.disabled = false;
        btnEl.style.opacity = "";
        if (origText && !btnEl.querySelector("svg")) btnEl.textContent = origText;
      }
    }
  }

  const contactForm = document.getElementById("home-contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", async function (e) {
      e.preventDefault();
      let statusEl = contactForm.querySelector(".contact-submit-status");
      if (!statusEl) {
        statusEl = document.createElement("p");
        contactForm.appendChild(statusEl);
      }
      statusEl.className = "contact-submit-status text-sm font-semibold text-[#0058FF] mt-3";
      statusEl.textContent = "Sending your project enquiry...";
      const btn = contactForm.querySelector('button[type="submit"]');
      const result = await sendBlackrocMail({
        source: "Homepage Contact Form",
        name: contactForm.querySelector("#contact-name")?.value || "",
        email: contactForm.querySelector("#contact-email")?.value || "",
        phone: contactForm.querySelector("#contact-phone")?.value || "",
        company: contactForm.querySelector("#contact-company")?.value || "",
        service: contactForm.querySelector("#contact-service")?.value || "",
        message: contactForm.querySelector("#contact-message")?.value || ""
      }, btn);
      statusEl.className = "contact-submit-status text-sm font-semibold mt-3 " + (result.ok ? "text-[#25D366]" : "text-red-400");
      statusEl.textContent = result.message;
      if (result.ok) contactForm.reset();
    });
  }

  // --------------------------------------------------------------------------
  // 11. EXIT INTENT POPUP HANDLERS
  // --------------------------------------------------------------------------
  const exitPopup = document.getElementById("exitIntentPopup");
  if (exitPopup) {
    exitPopup.querySelectorAll("[data-exit-intent-close]").forEach((btn) => {
      btn.addEventListener("click", () => {
        exitPopup.classList.remove("is-open");
        exitPopup.setAttribute("aria-hidden", "true");
        document.body.classList.remove("exit-intent-open");
      });
    });
    const exitForm = exitPopup.querySelector(".exit-intent-popup__form");
    if (exitForm) {
      exitForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const st = exitForm.querySelector(".exit-intent-popup__status");
        const emailVal = exitForm.querySelector('input[type="email"]')?.value || "";
        const btn = exitForm.querySelector('button[type="submit"]');
        if (st) {
          st.className = "exit-intent-popup__status";
          st.textContent = "Sending request...";
        }
        const result = await sendBlackrocMail({
          source: "Exit Intent Growth Audit",
          name: "Website Audit Visitor",
          email: emailVal,
          message: "Requested complimentary website and SEO audit."
        }, btn);
        if (st) {
          st.className = "exit-intent-popup__status " + (result.ok ? "is-success" : "is-error");
          st.textContent = result.ok ? "Audit request received! Check your inbox shortly." : result.message;
        }
        if (result.ok) exitForm.reset();
      });
    }
  }


  // --------------------------------------------------------------------------
  // 12. BACK TO TOP BUTTON
  // --------------------------------------------------------------------------
  const backToTopBtn = document.getElementById("back-to-top-btn");
  function syncBackToTop() {
    if (!backToTopBtn) return;
    if (window.scrollY > 360) {
      backToTopBtn.classList.add("is-visible");
    } else {
      backToTopBtn.classList.remove("is-visible");
    }
  }
  syncBackToTop();
  window.addEventListener("scroll", syncBackToTop, { passive: true });
  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }



  // --------------------------------------------------------------------------
  // 13. START-A-PROJECT 5-STEP INTERACTIVE QUOTE WIZARD
  // --------------------------------------------------------------------------
  const qwForm = document.getElementById("quote-wizard-form");
  if (qwForm) {
    const panels = Array.from(qwForm.querySelectorAll(".qw-panel"));
    const dots = Array.from(document.querySelectorAll(".qw-step-dot"));
    const progressLine = document.getElementById("qw-progress-line");
    const prevBtn = document.getElementById("qw-prev-btn");
    const nextBtn = document.getElementById("qw-next-btn");
    const submitBtn = document.getElementById("qw-submit-btn");
    const errBox = document.getElementById("qw-error-msg");
    const successBox = document.getElementById("qw-success-box");
    const summaryTxt = document.getElementById("qw-summary-txt");
    const resetBtn = document.getElementById("qw-reset-btn");
    let qwStep = 1;

    function syncWizardUI() {
      panels.forEach((p, i) => {
        p.classList.toggle("hidden", i + 1 !== qwStep);
      });
      dots.forEach((d, i) => {
        const sNum = i + 1;
        const active = sNum === qwStep;
        const done = sNum < qwStep;
        d.textContent = done ? "✓" : String(sNum);
        d.className = "qw-step-dot relative z-10 h-8 w-8 rounded-full text-xs font-bold flex items-center justify-center border-2 transition-all cursor-pointer " +
          (active || done ? "bg-[#0058FF] text-white border-[#0058FF]" : "bg-[#161925] text-white/60 border-white/20");
      });
      if (progressLine) {
        const pct = (qwStep - 1) / (panels.length - 1);
        progressLine.style.width = pct <= 0 ? "0px" : `calc((100% - 2rem) * ${pct})`;
      }
      if (prevBtn) prevBtn.classList.toggle("invisible", qwStep === 1);
      if (nextBtn) nextBtn.classList.toggle("hidden", qwStep === panels.length);
      if (submitBtn) submitBtn.classList.toggle("hidden", qwStep !== panels.length);
    }

    // Multi-select step 1 tiles
    qwForm.querySelectorAll(".qw-opt-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const wasSel = btn.classList.contains("is-selected");
        const countSel = qwForm.querySelectorAll(".qw-opt-btn.is-selected").length;
        if (wasSel && countSel === 1) return; // keep at least one selected
        btn.classList.toggle("is-selected");
        const sel = btn.classList.contains("is-selected");
        btn.className = "qw-opt-btn px-4 py-3.5 rounded-xl border text-[13px] font-bold text-left transition-all cursor-pointer " +
          (sel ? "is-selected border-[#0058FF] bg-[#0058FF] text-white" : "border-white/15 bg-white/[0.04] hover:border-[#0058FF]/70 text-white/85");
      });
    });

    // Single-select tiles (Step 2 & Step 3)
    qwForm.querySelectorAll(".qw-single-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const parentPanel = btn.closest(".qw-panel");
        if (!parentPanel) return;
        parentPanel.querySelectorAll(".qw-single-btn").forEach((sib) => {
          sib.className = "qw-single-btn px-4 py-3.5 rounded-xl border border-white/15 bg-white/[0.04] hover:border-[#0058FF]/70 text-white/85 text-[13px] font-bold text-left transition-all cursor-pointer " +
            (sib.classList.contains("sm:col-span-2") ? "sm:col-span-2" : "");
        });
        btn.className = "qw-single-btn is-selected px-4 py-3.5 rounded-xl border border-[#0058FF] bg-[#0058FF] text-white text-[13px] font-bold text-left transition-all cursor-pointer " +
          (btn.classList.contains("sm:col-span-2") ? "sm:col-span-2" : "");
      });
    });

    dots.forEach((d) => {
      d.addEventListener("click", () => {
        const target = parseInt(d.getAttribute("data-goto-step"), 10);
        if (target >= 1 && target <= panels.length) {
          qwStep = target;
          syncWizardUI();
        }
      });
    });

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        if (qwStep < panels.length) {
          qwStep++;
          syncWizardUI();
        }
      });
    }
    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        if (qwStep > 1) {
          qwStep--;
          syncWizardUI();
        }
      });
    }

    qwForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = document.getElementById("qw-name")?.value.trim();
      const email = document.getElementById("qw-email")?.value.trim();
      const phone = document.getElementById("qw-phone")?.value.trim();
      const company = document.getElementById("qw-company")?.value.trim() || "";
      const website = document.getElementById("qw-website")?.value.trim() || "";
      const notes = document.getElementById("qw-notes")?.value.trim() || "";
      if (!name || !email || !email.includes("@") || !phone) {
        if (errBox) {
          errBox.textContent = "Please enter your name, valid email address, and phone number.";
          errBox.classList.remove("hidden");
        }
        return;
      }
      if (errBox) errBox.classList.add("hidden");

      const services = Array.from(qwForm.querySelectorAll(".qw-opt-btn.is-selected")).map((b) => b.getAttribute("data-qw-service")).join(", ");
      const budget = qwForm.querySelector('[data-qw-budget].is-selected')?.getAttribute("data-qw-budget") || "To be discussed";
      const timeline = qwForm.querySelector('[data-qw-timeline].is-selected')?.getAttribute("data-qw-timeline") || "Flexible";

      const result = await sendBlackrocMail({
        source: "5-Step Project Quote Wizard",
        name,
        email,
        phone,
        company,
        website,
        service: services,
        budget,
        timeline,
        message: notes
      }, submitBtn);

      if (!result.ok) {
        if (errBox) {
          errBox.textContent = result.message;
          errBox.classList.remove("hidden");
        }
        return;
      }

      if (summaryTxt) {
        summaryTxt.textContent = `Thanks ${name}! Our Preston studio has logged your request for ${services} (${budget} • ${timeline}). We have emailed a confirmation copy and will send your tailored proposal to ${email} within 24 hours.`;
      }
      qwForm.classList.add("hidden");
      if (successBox) successBox.classList.remove("hidden");
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        qwForm.reset();
        qwStep = 1;
        syncWizardUI();
        qwForm.classList.remove("hidden");
        if (successBox) successBox.classList.add("hidden");
      });
    }
    syncWizardUI();
  }

  // --------------------------------------------------------------------------
  // 14. REVIEWS PAGE FILTER TABS
  // --------------------------------------------------------------------------
  const revFilterBtns = Array.from(document.querySelectorAll("#reviews-filter-bar .rev-filter-btn"));
  const revGridCards = Array.from(document.querySelectorAll("#reviews-grid .review-card"));
  if (revFilterBtns.length && revGridCards.length) {
    revFilterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-filter");
        revFilterBtns.forEach((b) => {
          const active = b === btn;
          b.className = "rev-filter-btn px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer " +
            (active ? "bg-[#0058FF] text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200");
        });
        revGridCards.forEach((card) => {
          const srv = (card.getAttribute("data-service") || "").toLowerCase();
          const show = filter === "all" ||
            (filter === "Website" && (srv.includes("web") || srv.includes("commerce") || srv.includes("development"))) ||
            (filter === "Brand" && (srv.includes("brand") || srv.includes("design") || srv.includes("social") || srv.includes("graphic")));
          card.style.display = show ? "flex" : "none";
          if (show) { card.style.opacity = "1"; card.style.transform = ""; }
        });
        if (window.ScrollTrigger) window.ScrollTrigger.refresh();
      });
    });
  }

  // Projects / Work Page Interactive Filter Tabs
  const projFilterBtns = Array.from(document.querySelectorAll("#proj-filter-bar .proj-filter-btn"));
  const projGridCards = Array.from(document.querySelectorAll("#projects-page-grid .project-page-card"));
  if (projFilterBtns.length && projGridCards.length) {
    projFilterBtns.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const filter = (btn.getAttribute("data-proj-filter") || "all").toLowerCase();
        projFilterBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", active ? "true" : "false");
        });

        const shownCards = [];
        projGridCards.forEach((card) => {
          if (window.gsap) window.gsap.killTweensOf(card);
          const cats = (card.getAttribute("data-proj-cats") || "").toLowerCase().split(/\s+/);
          const show = filter === "all" ||
            cats.includes(filter) ||
            (filter === "branding" && cats.includes("creative"));
          if (show) {
            card.style.display = "flex";
            card.style.opacity = "1";
            card.style.visibility = "visible";
            card.style.transform = "";
            shownCards.push(card);
          } else {
            card.style.display = "none";
          }
        });

        if (window.gsap && shownCards.length) {
          window.gsap.fromTo(
            shownCards,
            { y: 12, opacity: 0.25 },
            { y: 0, opacity: 1, duration: 0.25, stagger: 0.025, ease: "power2.out", clearProps: "all" }
          );
        }
      });
    });
  }

  // --------------------------------------------------------------------------
  // 15. LONG-FORM SEO INSIGHT ARTICLE READER (?id=1..10) & CONTACT PAGE FORM
  // --------------------------------------------------------------------------
  const cpForm = document.getElementById("contact-page-form");
  if (cpForm) {
    cpForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const st = document.getElementById("cp-status");
      const btn = cpForm.querySelector('button[type="submit"]');
      if (st) {
        st.className = "text-sm font-semibold text-[#0058FF] pt-2";
        st.textContent = "Sending your message...";
        st.classList.remove("hidden");
      }
      const result = await sendBlackrocMail({
        source: "Contact Page Enquiry",
        name: cpForm.querySelector('input[type="text"]')?.value || "",
        email: cpForm.querySelector('input[type="email"]')?.value || "",
        phone: cpForm.querySelector('input[type="tel"]')?.value || "",
        service: cpForm.querySelector("select")?.value || "",
        message: cpForm.querySelector("textarea")?.value || ""
      }, btn);
      if (st) {
        st.className = "text-sm font-semibold pt-2 " + (result.ok ? "text-[#25D366]" : "text-red-400");
        st.textContent = result.message;
        st.classList.remove("hidden");
      }
      if (result.ok) cpForm.reset();
    });
  }

  const postTitleEl = document.getElementById("post-title");
  if (postTitleEl) {
    function buildRichEssay(cfg) {
      const tocLinks = [
        { href: "#sec-1", label: cfg.h1 },
        { href: "#sec-2", label: cfg.h2 },
        { href: "#sec-3", label: cfg.h3 },
        { href: "#sec-4", label: cfg.h4 },
        { href: "#sec-faq", label: "5. Frequently asked questions" }
      ];
      return `
        <div class="rounded-2xl bg-[#F8FAFC] border border-gray-200 p-6 sm:p-7 mb-4">
          <p class="text-xs font-bold tracking-[0.08em] text-[#0058FF] mb-2">Executive summary &amp; key takeaways</p>
          <p class="text-[16.5px] font-semibold text-[#0B0C0D] leading-relaxed mb-3.5">${cfg.lead}</p>
          <ul class="space-y-2 text-[14.5px] text-gray-700 list-disc pl-5">
            ${cfg.takeaways.map(t => `<li>${t}</li>`).join("")}
          </ul>
          <div class="mt-5 pt-4 border-t border-gray-200">
            <p class="text-[11px] font-bold uppercase tracking-[0.08em] text-gray-500 mb-2">In this guide</p>
            <div class="flex flex-wrap gap-2">
              ${tocLinks.map(l => `<a href="${l.href}" class="inline-flex items-center px-3 py-1 rounded-full bg-white border border-gray-200 text-[12.5px] font-semibold text-[#0B0C0D] hover:border-[#0058FF] hover:text-[#0058FF] transition-colors">${l.label}</a>`).join("")}
            </div>
          </div>
        </div>

        <p>${cfg.intro}</p>
        <p>${cfg.intro2}</p>

        <h2 id="sec-1" class="text-[24px] sm:text-[28px] font-bold text-[#0B0C0D] pt-4 scroll-mt-28">${cfg.h1}</h2>
        <p>${cfg.p1a}</p>
        <p>${cfg.p1b}</p>
        <blockquote class="rounded-2xl bg-[#F8FAFC] border-l-4 border-[#0058FF] p-6 text-[16px] font-semibold text-[#0B0C0D]">
          “${cfg.quote}”
        </blockquote>
        <p>${cfg.p1c}</p>

        <h2 id="sec-2" class="text-[24px] sm:text-[28px] font-bold text-[#0B0C0D] pt-4 scroll-mt-28">${cfg.h2}</h2>
        <p>${cfg.p2a}</p>
        <ul class="list-disc pl-6 space-y-2.5 text-gray-700">
          ${cfg.bullets.map(b => `<li>${b}</li>`).join("")}
        </ul>
        <div class="rounded-2xl border border-gray-200 overflow-hidden my-4">
          <div class="bg-[#0B0D14] text-white px-5 py-3 text-xs font-bold tracking-[0.06em] flex items-center justify-between">
            <span>Commercial benchmark comparison</span>
            <span class="text-[#0058FF]">UK Studio Standard</span>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-gray-200 bg-white">
            <div class="p-5">
              <p class="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Common bottleneck</p>
              <p class="text-[14.5px] text-gray-700 leading-relaxed">${cfg.matrixBefore}</p>
            </div>
            <div class="p-5 bg-[#F8FAFC]">
              <p class="text-xs font-bold uppercase tracking-wider text-[#0058FF] mb-2">High-performing execution</p>
              <p class="text-[14.5px] font-medium text-[#0B0C0D] leading-relaxed">${cfg.matrixAfter}</p>
            </div>
          </div>
        </div>

        <h2 id="sec-3" class="text-[24px] sm:text-[28px] font-bold text-[#0B0C0D] pt-4 scroll-mt-28">${cfg.h3}</h2>
        <p>${cfg.p3a}</p>
        <h3 class="text-[19px] sm:text-[21px] font-bold text-[#0B0C0D] pt-2">${cfg.h3sub}</h3>
        <p>${cfg.p3b}</p>
        <p>${cfg.p3c}</p>

        <h2 id="sec-4" class="text-[24px] sm:text-[28px] font-bold text-[#0B0C0D] pt-4 scroll-mt-28">${cfg.h4}</h2>
        <p>${cfg.p4intro}</p>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 my-2">
          ${cfg.roadmap.map((step, i) => `
            <div class="rounded-2xl border border-gray-200 bg-[#F8FAFC] p-5">
              <p class="text-[11px] font-bold text-[#0058FF] mb-1">Phase 0${i + 1}</p>
              <h3 class="text-[15.5px] font-bold text-[#0B0C0D] mb-2">${step.phase}</h3>
              <p class="text-[13.5px] text-gray-600 leading-relaxed">${step.detail}</p>
            </div>
          `).join("")}
        </div>
        <p>${cfg.p4outro}</p>

        <h2 id="sec-faq" class="text-[24px] sm:text-[28px] font-bold text-[#0B0C0D] pt-4 scroll-mt-28">5. Frequently asked questions</h2>
        <div class="space-y-4">
          ${cfg.faqs.map(f => `
            <div class="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
              <h3 class="text-[16px] font-bold text-[#0B0C0D] mb-2">${f.q}</h3>
              <p class="text-[14.5px] text-gray-600 leading-relaxed">${f.a}</p>
            </div>
          `).join("")}
        </div>

        <div class="rounded-2xl bg-[#0B0D14] text-white p-6 sm:p-8 mt-6 border border-white/10">
          <p class="text-xs font-bold text-[#0058FF] mb-1.5">Bottom line for UK businesses</p>
          <p class="text-[15.5px] text-white/85 leading-relaxed mb-4">${cfg.conclusion}</p>
          <div class="flex flex-wrap gap-3">
            <a href="start-a-project" class="inline-flex items-center px-5 py-2.5 rounded-full bg-[#0058FF] text-white text-[13px] font-bold hover:bg-blue-600 transition-colors">Request a tailored quote →</a>
            <a href="contact" class="inline-flex items-center px-5 py-2.5 rounded-full bg-white/10 border border-white/15 text-white text-[13px] font-semibold hover:bg-white/20 transition-colors">Speak to our Preston studio</a>
          </div>
        </div>
      `;
    }

    const essays = [
      {
        cat: "Brand strategy",
        readTime: "7 min read",
        title: "Building cohesive brand systems that command higher market trust",
        img: "assets/images/insights/insight_01.webp",
        lead: "Why visual identity, consistent typography, and messaging clarity turn first-time website visitors into higher-value UK commercial enquiries.",
        takeaways: [
          "Fragmented freelance assets quietly signal lower reliability and force businesses to compete on price.",
          "Unified digital + print design systems increase buyer confidence before a salesperson speaks.",
          "Pairing Preston/UK local positioning with clear customer proof accelerates organic conversions."
        ],
        intro: "Walk through any high-street or search results page in Lancashire and a familiar pattern emerges immediately: capable, experienced businesses losing qualified customers to rivals with sharper branding and clearer websites. Too often, ambitious companies treat visual identity and web engineering as disconnected checklists—hiring one supplier for a logo, another for a quick template site, and someone else for flyers or social graphics.",
        h1: "1. Why fragmented branding quietly caps your quote value",
        p1a: "Decision-makers form their first impression of an unfamiliar business in less than five seconds. When fonts change between your hero headline, PDF brochure, and Instagram reels, or when dated imagery clashes with modern UI chrome, prospects subconsciously downgrade perceived authority.",
        p1b: "By contrast, businesses operating from a documented brand system command higher project budgets because their digital presentation feels dependable, established, and organized from day one.",
        quote: "Your brand system works like silent sales credibility—when design, photography, and copy align cleanly, buyers trust your pricing before asking for a discount.",
        h2: "2. Core pillars of an effective UK brand architecture",
        p2a: "A practical commercial identity system does not need rigid academic rules; it needs repeatable building blocks your entire team can apply effortlessly across web, print, and social channels.",
        bullets: [
          "<strong>Typographic discipline:</strong> Lock in one primary geometric family such as Manrope across headings, body paragraphs, quote PDFs, and campaign graphics.",
          "<strong>Disciplined colour hierarchy:</strong> Anchor brand memory around clean monochrome contrast paired with one unmistakable accent tone (#0058FF) across CTAs and highlights.",
          "<strong>Authentic proof imagery:</strong> Replace generic clipart with unstretched, sharply art-directed mockups, workshop shots, and real client case studies.",
          "<strong>Customer-first messaging:</strong> Lead with what you solve, where you operate (Preston, Lancashire, UK), and clear verified outcomes."
        ],
        h3: "3. Translating visual trust directly into web conversion SEO",
        p3a: "Google rewards user engagement signals alongside clean technical code. When visitors land on a coherent, well-structured page, bounce rates drop, time-on-page climbs, and multi-page exploration naturally strengthens search performance.",
        p3b: "That synergy is why Blackroc builds strategy, identity guidelines, and responsive frontend development inside one studio team rather than splitting creative and technical handovers.",
        conclusion: "Treat your brand identity and website as a single unified engine. Audit every page, vehicle wrap, and quote deck this quarter—standardizing typography, trimming visual clutter, and placing measurable client proof right beside clear next steps.",
        intro2: "In competitive UK local and national markets, prospective clients compare three to five providers in parallel browser tabs before making a single phone call. When your digital presence feels cohesive, modern, and transparent across desktop and mobile, buyers immediately filter you into their shortlist.",
        p1c: "Consistent identity also lowers downstream marketing cost: every paid social ad, Google Map listing, and referral link lands on a recognizable, authoritative destination rather than a mismatched template.",
        matrixBefore: "Mismatched freelance logos, inconsistent fonts across web and print, weak low-res stock imagery, and generic vague copy that leaves buyers uncertain.",
        matrixAfter: "Single typographic system (Manrope), crisp monochrome + #0058FF contrast, genuine UK project mockups, and proof-driven service pages built to convert.",
        h3sub: "Aligning search intent with brand positioning",
        p3c: "Pair visual coherence with search-ready heading structure, city and county service signals, and fast Core Web Vitals so high-intent local searchers land on pages engineered to close enquiries.",
        h4: "4. 90-day brand & web unification roadmap",
        p4intro: "Whether refreshing an established Preston trade company or launching a national retail storefront, disciplined phased rollout avoids operational disruption:",
        roadmap: [
          { phase: "Audit & brand kit", detail: "Consolidate logo vectors, Manrope type scales, colour tokens, and proof photography across all assets." },
          { phase: "Flagship web launch", detail: "Deploy high-contrast service and industry pages with structured FAQ, LocalBusiness schema, and multi-step quote flows." },
          { phase: "Ongoing search growth", detail: "Publish sector case studies, build verified Google reviews, and run consistent social creative campaigns." }
        ],
        p4outro: "Track branded search volume, organic quote completions, and average deal value across every quarter following launch to measure tangible commercial lift.",
        faqs: [
          { q: "Do we need a completely new name to upgrade our brand system?", a: "No. Keeping your trading name while refining typography, layout consistency, photography, and digital UX preserves hard-earned local goodwill while raising perceived authority." },
          { q: "How long does a unified identity and website overhaul take?", a: "Most UK SME brand systems and custom websites move from discovery to live deployment within 4 to 8 weeks with clear milestone check-ins." },
          { q: "Will updated branding improve SEO performance?", a: "Stronger engagement metrics—longer dwell time, lower bounce rates, and cleaner heading semantics—directly complement local and technical search optimization." }
        ]
      },
      {
        cat: "Web development",
        readTime: "8 min read",
        title: "Why custom Shopify & web engineering outperforms bloated templates",
        img: "assets/images/insights/insight_02.webp",
        lead: "How bespoke frontend architecture, lean asset pipelines, and clean semantic HTML SEO elevate Google rankings and mobile checkout speed.",
        takeaways: [
          "Heavy multipurpose themes bundle dozens of unused JavaScript widgets that stall mobile page loads.",
          "Every second gained on Core Web Vitals measurably reduces visitor drop-off and basket abandonment.",
          "Clean heading hierarchies and structured JSON-LD unlock rich search snippets automatically."
        ],
        intro: "For growing UK companies and online retailers, launching quickly on a crowded off-the-shelf theme often looks tempting initially. Within months, however, third-party page builders, conflicting plugin updates, and oversized hero assets degrade load speeds until mobile conversion rates plateau.",
        h1: "1. The hidden performance tax of bloated themes",
        p1a: "Open the inspector on an average template website and you will routinely find multiple font families, unused CSS bundles, blocking popups, and oversized uncompressed images stalling Largest Contentful Paint past four seconds on 4G mobile connections.",
        p1b: "Search engines explicitly penalize sluggish responsiveness via Core Web Vitals, while real UK buyers simply tap Back and choose the faster competitor above you.",
        quote: "Speed is not a minor developer detail—faster rendering directly lowers customer acquisition costs across Google Ads, Meta Ads, and organic SEO.",
        h2: "2. What clean bespoke web engineering prioritizes",
        p2a: "Engineering a fast, high-converting WordPress or Shopify site starts with trimming everything visitors do not need and optimizing every asset they do see:",
        bullets: [
          "<strong>Right-sized WebP & MP4 media:</strong> Strict aspect-ratio containers ensure photography never stretches or triggers layout shifts while staying crisp.",
          "<strong>Semantic SEO foundations:</strong> Clean single H1 per view, logical H2–H3 hierarchy, descriptive alt tags, canonical URLs, and LocalBusiness JSON-LD markup.",
          "<strong>Focused interactive patterns:</strong> Hardware-accelerated transitions for drawers, mega menus, FAQs, and multi-step estimators rather than heavy jQuery packs.",
          "<strong>Cross-viewport verification:</strong> Rigorous testing across 375px mobile handsets, tablets, and 1440px widescreens before launch."
        ],
        h3: "3. Designing for commercial longevity & low maintenance",
        p3a: "A clean custom codebase does more than score green on Lighthouse—it stays effortless for marketing teams to extend without fragile plugins breaking layouts during routine updates.",
        p3b: "Paired with reliable managed UK hosting and proactive security monitoring, bespoke development pays for itself rapidly through higher inbound conversion efficiency.",
        conclusion: "Before investing another pound into driving paid clicks toward a slow template site, benchmark mobile speed and user friction. Clean bespoke engineering lifts returns across every traffic channel you already pay for.",
        intro2: "Both Google PageSpeed diagnostics and real UK buyer telemetry tell the same story: trimming unnecessary third-party scripts and keeping DOM weight predictable unlocks higher ad Quality Scores and stronger organic search visibility.",
        p1c: "Removing heavy multipurpose builders also strengthens security and long-term reliability—eliminating fragile plugin conflicts whenever core platform updates ship.",
        matrixBefore: "30+ third-party plugins, 4s+ mobile LCP, layout shift jumping during scroll, and duplicate H1 tags hidden inside page-builder modules.",
        matrixAfter: "Lean custom frontend engineering, crisp WebP/MP4 sizing matching exact render aspect ratios, semantic HTML5, and instant mobile drawer interactions.",
        h3sub: "Technical SEO & structured data advantage",
        p3c: "Alongside clean speed, custom builds embed precise Open Graph tags, single canonical links, LocalBusiness / FAQ JSON-LD schema, and descriptive alt attributes across every media asset.",
        h4: "4. 90-day web engineering & SEO upgrade roadmap",
        p4intro: "Migrating away from a slow template onto custom architecture follows a safe, search-preserving sequence:",
        roadmap: [
          { phase: "Speed & URL audit", detail: "Benchmark current Core Web Vitals, inventory live indexed URLs, and map exact 301 preservation rules." },
          { phase: "Clean frontend build", detail: "Engineer bespoke responsive layouts with strict image containers, zero CLS, and native SEO metadata." },
          { phase: "Monitor & scale", detail: "Verify Search Console coverage, track mobile conversion lift, and ship new landing pages cleanly." }
        ],
        p4outro: "Teams consistently see mobile bounce rates drop and enquiry completion rise within the very first month of moving off bloated theme builders.",
        faqs: [
          { q: "Can we keep WordPress or Shopify without slow theme builders?", a: "Yes. Using lightweight custom themes on WordPress, Shopify, or pure HTML/CSS/JS gives content teams easy control without shipping megabytes of unused scripts." },
          { q: "Will rebuilding our site hurt existing Google rankings?", a: "No—preserving URL structures, setting clean 301 redirects where needed, and improving page speed routinely boosts organic rankings post-launch." },
          { q: "Do we own the finished custom code?", a: "Yes, 100%. Every client retains full ownership of source files, domains, hosting access, and creative assets." }
        ]
      },
      {
        cat: "Conversion UX",
        readTime: "6 min read",
        title: "Designing service websites built to turn traffic into qualified leads",
        img: "assets/images/insights/insight_03.webp",
        lead: "Practical UX architecture, social proof placement, and progressive multi-step quote flows that convert UK trade and B2B traffic reliably.",
        takeaways: [
          "Visitors decide within moments whether your service covers their exact scope and region.",
          "Progressive multi-step quote wizards boost lead quality while lowering perceived form friction.",
          "Sticky FAQs and verified review badges resolve buyer hesitations right before checkout or enquiry."
        ],
        intro: "Traffic alone does not grow an agency, contractor, or regional service business—qualified commercial conversations do. Yet countless well-funded UK websites bury phone numbers, force buyers through 12 intimidating single-page form fields, or hide real project photography behind vague copy.",
        h1: "1. Replacing intimidating contact walls with guided momentum",
        p1a: "Think about how people actually buy online today: clicking an option tile for 'Shopify store' or '£2,500 – £5,000' requires almost zero mental effort, whereas drafting an open-ended essay into an empty contact box feels like homework.",
        p1b: "When we replace generic contact boxes with clean 5-step project planners—asking service type first, budget second, timeline third, and contact details last—completion rates rise alongside clearer sales qualification.",
        quote: "Friction kills warm enquiries; guided step-by-step momentum turns casual browsers into structured, high-intent leads.",
        h2: "2. High-leverage UX placements across service pages",
        p2a: "Across trades, healthcare, e-commerce, and professional service builds in Preston and across the UK, four visual anchors consistently lift enquiry volume:",
        bullets: [
          "<strong>Transparent contact visibility:</strong> Keep a clickable UK phone number and WhatsApp shortcut visible without cluttering navigation.",
          "<strong>Adjacent client proof:</strong> Display verified star ratings, client industries, and concise case summaries near primary CTAs.",
          "<strong>Sticky answers beside objections:</strong> Pair sticky introductory cards with scannable FAQ accordions covering timelines, templates, ownership, and SEO.",
          "<strong>Consistent primary actions:</strong> Standardize primary pill buttons visually across sections so visitors always spot next steps intuitively."
        ],
        h3: "3. Measuring real ROI post-launch",
        p3a: "After launch, tracking click-through rates from Hero CTA, Services tabs, and Insights articles into your quote planner quickly reveals which topics generate the strongest enquiries.",
        p3b: "Continuous iterative tightening—sharpening headlines, adding new verified reviews, and publishing sector case studies—compounds conversion gains steadily year over year.",
        conclusion: "Review your own homepage on a 375px phone screen right now: can a prospect verify what you do, see real work proof, and request a tailored quote inside 30 seconds?",
        intro2: "High-converting B2B and local service websites guide attention deliberately: answering who you help, demonstrating past regional results, addressing pricing objections, and offering a low-friction next step.",
        p1c: "Structured progressive forms also protect sales time by surfacing project scope, budget range, and preferred timeframe before your first telephone call.",
        matrixBefore: "Single crowded 10-field contact form, vague hero slogans without UK location cues, hidden reviews, and inconsistent CTA button styles.",
        matrixAfter: "5-step guided project estimator, prominent +44 phone & WhatsApp actions, categorized verified reviews, and sticky FAQ resolution.",
        h3sub: "Trust psychology on mobile screens",
        p3c: "Because over 60% of initial service searches happen on mobile devices across Lancashire and the UK, placing verified testimonials, clear pricing context, and tap-to-call actions within thumb reach turns passive visitors into calls.",
        h4: "4. 90-day conversion optimization roadmap",
        p4intro: "Systematic UX upgrades deliver measurable lead gains without doubling ad spend:",
        roadmap: [
          { phase: "Friction audit", detail: "Review mobile first-screen clarity, broken forms, and missing proof badges across key landing pages." },
          { phase: "Quote flow & proof", detail: "Deploy guided multi-step quote capture paired with industry-specific case studies and real review filters." },
          { phase: "Split testing & SEO", detail: "Refine hero headlines, expand helpful buyer FAQs, and add targeted regional service pages." }
        ],
        p4outro: "Track cost per qualified enquiry alongside form start-to-completion ratios to confirm steady conversion improvements.",
        faqs: [
          { q: "Why use a multi-step quote form instead of a basic contact box?", a: "Progressive steps lower psychological effort by letting visitors tap quick options first, lifting both completion rate and enquiry detail." },
          { q: "Should pricing guides appear on service websites?", a: "Showing transparent starting ranges or interactive estimator tiers filters out mismatched budgets while attracting confident commercial buyers." },
          { q: "How fast should mobile pages respond for local lead-gen?", a: "Aim for smooth instant visual rendering under 2 seconds on 4G mobile so impatient searchers never bounce back to Google." }
        ]
      },
      {
        cat: "Creative design",
        readTime: "6 min read",
        title: "Unified design languages across web, social, and commercial print",
        img: "assets/images/insights/insight_04.webp",
        lead: "Aligning digital storefronts, social ad creative, pitch decks, and physical fleet collateral under one memorable creative direction.",
        takeaways: [
          "Commercial recognition compounds when signage, social posts, and website typography match seamlessly.",
          "Single-studio creative direction eliminates stylistic drift between digital and offline marketing.",
          "Component design systems let growing teams ship campaign landing pages in days rather than weeks."
        ],
        intro: "Notice how leading UK hospitality, property, and retail brands feel immediately recognizable whether you pass their signage in town, spot a reel on Instagram, or land on their Shopify checkout. That effortless recognition never happens by accident—it stems from unified art direction.",
        h1: "1. Bridging the gap between print collateral and responsive web UI",
        p1a: "Many traditional printers design brochures cleanly but lack digital UX instincts, while pure web agencies sometimes struggle with print typography, vehicle liveries, or packaging finishes. Splitting suppliers almost always produces subtle font, spacing, and colour mismatches.",
        p1b: "Managing graphic design, motion reels, and responsive web development inside one studio guarantees pixels and ink speak the exact same language.",
        quote: "Repetition builds memory—when digital campaigns echo physical brand touchpoints cleanly, local trust accelerates.",
        h2: "2. Practical components of a cohesive multi-channel toolkit",
        p2a: "Whether preparing for a major rebrand or tightening everyday sales collateral, prioritize four shared standards:",
        bullets: [
          "Shared primary/secondary colour tokens tested across both backlit OLED screens and matte stock print.",
          "Unified button shapes, rounded corner geometry, and clean grid spacing across landing pages and social templates.",
          "Clean photography framing with unstretched proportions across wide hero banners and 16:10 insight cards.",
          "Custom favicons and Open Graph social preview banners so shared links look curated in WhatsApp and LinkedIn feeds."
        ],
        h3: "3. Faster campaign velocity without sacrificing polish",
        p3a: "Once your design rules and modular component library exist, producing seasonal offers, recruitment campaigns, or new sector pages requires minimal creative friction.",
        p3b: "Every new asset reinforces previous impressions rather than forcing audiences to relearn who you are.",
        conclusion: "Centralize your logo vectors, typographic hierarchy, and photography direction into one living brand toolkit before launching your next advertising push.",
        intro2: "Across digital feeds, vehicle livery, exhibition signage, and web landing pages, visual consistency determines whether prospects remember your name two weeks later when budget approval clears.",
        p1c: "Working inside one multidisciplinary studio eliminates translation errors between print artwork specifications and responsive screen UI components.",
        matrixBefore: "Disconnected agencies producing conflicting social graphics, print flyers, and web banners with mismatched colours and stretched visuals.",
        matrixAfter: "Single studio creative system spanning responsive web design, campaign creative, branded OG social previews, and print-ready assets.",
        h3sub: "Open Graph & WhatsApp link branding",
        p3c: "Modern referrals frequently travel via WhatsApp messages and LinkedIn shares. Custom 1200×630 Open Graph preview banners and sharp SVG favicons ensure every shared link carries instant studio credibility.",
        h4: "4. Multi-channel creative rollout roadmap",
        p4intro: "Harmonize physical and digital creative smoothly over three focused milestones:",
        roadmap: [
          { phase: "Visual token lock", detail: "Standardize typography, primary accents, corner geometry, and grid spacing rules across web and print." },
          { phase: "Digital asset pack", detail: "Roll out matching favicons, OG cards, pitch templates, and clean aspect-ratio imagery across web pages." },
          { phase: "Campaign velocity", detail: "Produce coordinated seasonal web sections, Instagram reels, and local mailers from shared templates." }
        ],
        p4outro: "Consistent presentation lowers creative production time across every future promotion while building unmistakable local recall.",
        faqs: [
          { q: "What sizes matter most for shared social & WhatsApp link previews?", a: "A crisp 1200×630px PNG/JPG Open Graph banner paired with multi-size SVG/PNG favicons guarantees sharp previews everywhere." },
          { q: "Can print and digital assets share exact design files?", a: "Core vectors and colour palettes stay unified, then export separately to RGB screen tolerances and CMYK print profiles cleanly." },
          { q: "Does Blackroc supply editable source templates?", a: "Yes—clients receive clean master artwork, typography guidelines, and reusable web/social components." }
        ]
      },
      {
        cat: "E-commerce",
        readTime: "7 min read",
        title: "Scaling Shopify Plus & WooCommerce stores for high-growth brands",
        img: "assets/images/insights/insight_05.webp",
        lead: "From fast collection discovery and uncropped product photography to friction-free mobile checkouts that boost conversion and AOV.",
        takeaways: [
          "Mobile shoppers now account for the majority of e-commerce traffic but abandon cluttered PDPs rapidly.",
          "Clear delivery reassurance, transparent returns, and fast Express Pay buttons directly increase conversions.",
          "Custom theme optimization avoids heavy app subscriptions that slow storefront responsiveness."
        ],
        intro: "Building an attractive online storefront is only step one of profitable e-commerce growth. Between collection browsing, product variant selection, and final checkout confirmation, tiny UX bottlenecks routinely cost ambitious retail brands 20% to 40% of potential revenue.",
        h1: "1. Structuring collection and product pages for instant clarity",
        p1a: "First-time buyers rely on crisp product mockups, honest sizing details, concise benefit bullets, and clear shipping rules before committing. Buried delivery costs are still the single biggest driver of unexpected basket abandonment.",
        p1b: "Surfacing free-shipping thresholds, dispatch cutoffs, and verified buyer ratings right alongside the Buy CTA keeps momentum moving smoothly into checkout.",
        quote: "The highest-leverage conversion gains rarely come from dramatic gimmicks—they come from removing hesitation on mobile product pages.",
        h2: "2. Technical essentials for high-converting Shopify & WooCommerce builds",
        p2a: "Across retail stores engineered by Blackroc, five foundational upgrades consistently improve average order value and conversion rate:",
        bullets: [
          "Zero heavy popups obscuring first-screen product photography on mobile viewports.",
          "Lean native metafields and structured category filters instead of sluggish filter apps.",
          "High-contrast tactile add-to-cart buttons backed by trusted express wallets.",
          "Thoughtful complementary bundle suggestions inside slide-out cart drawers."
        ],
        h3: "3. Connecting SEO, social creative, and repeat retention",
        p3a: "Combining search-optimized category descriptions, clean product schema, and cohesive Instagram/Facebook ad creative ensures shoppers recognize your aesthetic the second they land on your store.",
        p3b: "Following through with automated post-purchase review capture steadily turns one-time buyers into verified trust signals for future visitors.",
        conclusion: "Walk through a test purchase on your own store using mobile data today—trim every extra tap, slow script, or unclear fee standing between your visitor and confirmation.",
        intro2: "For ambitious Shopify Plus and WooCommerce merchants, marginal improvements across collection filters, shipping clarity, and page responsiveness directly multiply return on ad spend (ROAS).",
        p1c: "Fast category exploration combined with structured product schema also unlocks valuable organic shopping clicks alongside paid acquisition.",
        matrixBefore: "Intrusive spin-wheel popups on load, slow filter plugins, unclear VAT/delivery charges until final step, and cropped product photos.",
        matrixAfter: "Sub-second category pages, honest shipping progress bars inside slide-out carts, express Apple/Shop Pay checkout, and crisp studio visuals.",
        h3sub: "SEO for collection & category architecture",
        p3c: "Well-organized collection URLs, concise buyer-helpful collection copy, clean Product JSON-LD markup, and descriptive variant attributes attract high-intent non-branded UK searchers.",
        h4: "4. 90-day e-commerce conversion roadmap",
        p4intro: "Scale revenue predictably by fixing storefront leaks before cranking paid traffic:",
        roadmap: [
          { phase: "Storefront UX audit", detail: "Identify mobile PDP drop-offs, bloated apps hurting Core Web Vitals, and shipping surprises." },
          { phase: "Custom PDP & cart lift", detail: "Refine mobile buy-box clarity, express wallets, social review badges, and clean upsells." },
          { phase: "SEO & retention engine", detail: "Optimize collection SEO metadata and automate post-purchase review & repeat-order flows." }
        ],
        p4outro: "Watch mobile add-to-cart rate, checkout completion percentage, and returning customer revenue side by side.",
        faqs: [
          { q: "Should we choose Shopify Plus or WooCommerce in the UK?", a: "Shopify excels for low-maintenance speed and global checkout conversion; custom WooCommerce fits deep WordPress content integration or complex ERP rules." },
          { q: "How many apps should an e-commerce store run?", a: "As few as needed—replacing generic frontend badge or popup apps with lean native code protects storefront load times." },
          { q: "Can Blackroc migrate an existing catalogue without losing SEO?", a: "Yes. Complete 301 redirect mapping and structured metadata migration keep hard-won organic collection rankings safe." }
        ]
      },
      {
        cat: "Digital growth",
        readTime: "7 min read",
        title: "Local search and Google review systems that drive steady enquiries",
        img: "assets/images/insights/insight_06.webp",
        lead: "How structured UK local SEO, automated Google & Trustpilot review acquisition, and verified trust signals generate predictable inbound leads.",
        takeaways: [
          "Google Map Pack visibility relies heavily on consistent review velocity and accurate UK business citations.",
          "Showcasing real client feedback on dedicated review pages and home carousels reinforces organic SEO trust.",
          "Location-specific service copy helps UK businesses outrank generic national directories locally."
        ],
        intro: "Paid search clicks grow pricier every quarter across trades, healthcare, property, and consumer services. Yet companies that build strong organic local authority across Preston, Lancashire, and surrounding regions generate warm, zero-CPC enquiries week after week.",
        h1: "1. Why verified client reviews directly impact local rankings",
        p1a: "When homeowners or business managers search for specialists nearby, Google's local pack highlights top-rated companies right above organic listings. High star averages paired with recent, detailed customer reviews dramatically boost map clicks and direct phone calls.",
        p1b: "Simply hoping satisfied clients remember to leave feedback rarely scales. Polite, well-timed review prompts sent right after job handover double or triple monthly verified review counts reliably.",
        quote: "A steady flow of authentic client reviews builds durable local authority no competitor can outbid overnight.",
        h2: "2. Combining local on-page SEO with review proof",
        p2a: "Reviews work hardest when paired cleanly with fast, locally relevant web pages:",
        bullets: [
          "Ensure business name, Preston/Lancashire service area copy, and clickable +44 contact info stay consistent in markup and schema.",
          "Write dedicated industry and service pages answering authentic regional customer questions.",
          "Display real categorized reviews across your homepage marquee and dedicated filterable Reviews page."
        ],
        h3: "3. Turning online reputation into long-term compounding ROI",
        p3a: "Unlike switched-off ad campaigns where leads vanish immediately, every published case study, FAQ guide, and 5-star review stays active building credibility around the clock.",
        p3b: "Pair responsive reputation workflows with prompt replies to every reviewer, demonstrating genuine accountability before prospective clients even call.",
        conclusion: "Systematize your review requests this month and bring those genuine client voices front and center across your website.",
        intro2: "Across Preston, Manchester, and wider UK service hubs, local buyers rely on recent authentic feedback and clear regional competence more heavily than flashy advertising slogans.",
        p1c: "Structured review systems convert everyday satisfied jobs into lasting search visibility and stronger enquiry conversion.",
        matrixBefore: "Outdated sporadic reviews from two years ago, missing UK town/county service pages, and buried testimonials invisible to mobile visitors.",
        matrixAfter: "Steady automated review flow post-completion, clean LocalBusiness schema, dedicated UK industry guides, and filterable client reviews page.",
        h3sub: "Building real UK geographic authority",
        p3c: "Instead of keyword-stuffing town names unnaturally, create genuinely helpful regional case studies, transparent contact pages displaying real studio phone numbers, and clear service coverage.",
        h4: "4. 90-day local SEO & review roadmap",
        p4intro: "Establish dominant regional visibility step by step:",
        roadmap: [
          { phase: "Citation & schema tune", detail: "Align GBP profiles, exact +44 phone NAP details, and structured LocalBusiness JSON-LD markup." },
          { phase: "Review capture engine", detail: "Send friendly direct review links immediately after successful client handovers and reply thoughtfully." },
          { phase: "Showcase & regional SEO", detail: "Feature verified feedback across your homepage and dedicate service/industry pages to real outcomes." }
        ],
        p4outro: "Track Google Business Profile phone taps, map direction clicks, and non-branded organic leads quarterly.",
        faqs: [
          { q: "How many reviews do local UK service businesses need?", a: "Consistency matters most—steady authentic monthly reviews consistently signal active reliability over stale bursts." },
          { q: "Should client reviews live on their own dedicated page as well as home?", a: "Yes. Featuring highlights on home plus a categorized Reviews grid builds deep social proof for buyers comparing options." },
          { q: "Do replies to Google reviews affect local visibility?", a: "Active, courteous owner replies reassure human prospects and signal strong customer engagement on your business profile." }
        ]
      }
    ];

    // Add rich custom essays 7..10 cleanly (not stubs!)
    essays.push(
      {
        cat: "Performance",
        readTime: "6 min read",
        title: "Core Web Vitals and responsive layout lessons from commercial builds",
        img: "assets/images/insights/insight_07.webp",
        lead: "Keeping full-bleed studio video headers, responsive galleries, and interactive accordions lightning-fast without layout shift.",
        takeaways: [
          "Always pair autoplaying hero video backgrounds with lightweight WebP poster fallbacks.",
          "Explicit image aspect-ratio containers eliminate Cumulative Layout Shift (CLS) on initial paint.",
          "Use overflow-x: clip instead of overflow: hidden so position: sticky elements remain functional."
        ],
        intro: "Modern agency websites often struggle with a classic tension: visual ambition versus raw page speed. Full-bleed video backgrounds, smooth mega menus, and dense photography can look breathtaking—or jittery—depending entirely on frontend discipline.",
        h1: "1. Protecting layout stability across every viewport",
        p1a: "Whenever an image or card container lacks explicit ratio classes, browsers reflow paragraphs down the screen as assets arrive, hurting user experience and Google Core Web Vitals.",
        p1b: "Standardizing uniform aspect-ratio boxes (such as clean 16:10 or 628:340 crops matched 1:1 to source artwork) locks visual geometry before the very first frame finishes decoding.",
        quote: "Performance polish shows up in what users never notice—zero flicker, zero jumpiness, and effortless scroll flow.",
        h2: "2. Engineering smooth scroll & GPU transitions",
        p2a: "Practical CSS & DOM choices we verify on every build:",
        bullets: [
          "Prefer CSS transform and opacity animations on mobile navigation drawers for 60fps fluidity.",
          "Use overflow-x: clip on body and main containers so sticky FAQ guides and showcase stages stay pinned.",
          "Serve clean compressed MP4/WebM assets locally rather than heavy external embed scripts."
        ],
        h3: "3. Auditing real browser frames continuously",
        p3a: "Every layout update deserves inspection across real 375px mobile and 1440px desktop rendering with console and network monitors clear.",
        p3b: "Clean code hygiene ensures marketing agility never comes at the expense of customer speed.",
        conclusion: "Audit both visual ratios and CSS overflow rules across your core templates to deliver effortless desktop and mobile responsiveness.",
        intro2: "Every animation, sticky showcase column, and hero video should enhance brand perception without taxing mobile batteries or triggering visual layout jumps.",
        p1c: "Disciplined frontend craft turns complex multi-column creative websites into responsive, dependable experiences across Chrome, Safari, and Edge.",
        matrixBefore: "Oversized uncompressed hero videos, missing container aspect ratios triggering CLS flicker, and overflow: hidden breaking position: sticky.",
        matrixAfter: "Smooth MP4/WebP compression, matched aspect-ratio media boxes, overflow-x: clip safety, and crisp 60fps compositor transitions.",
        h3sub: "Testing across 375px and 1440px breakpoints",
        p3c: "Visual verification across compact mobile screens and full desktop viewports catches subtle clipping, button alignment quirks, and drawer transitions long before real customers encounter them.",
        h4: "4. Core Web Vitals hardening roadmap",
        p4intro: "Lock in smooth rendering without stripping visual ambition:",
        roadmap: [
          { phase: "Media sizing & ratios", detail: "Match image crop geometry cleanly to container dimensions and optimize oversized banners." },
          { phase: "Sticky & scroll fixes", detail: "Replace sticky-breaking overflow wrappers with overflow-x: clip and lean CSS transitions." },
          { phase: "Regression verification", detail: "Automate headless checks across viewports confirming zero console errors and zero broken assets." }
        ],
        p4outro: "Fast, calm interfaces elevate every impression across paid campaigns, organic search clicks, and direct client referrals.",
        faqs: [
          { q: "Why do position: sticky columns stop working on many websites?", a: "If any ancestor section sets overflow: hidden, browsers disable sticky positioning. Switching to overflow-x: clip preserves horizontal safety while keeping sticky columns working." },
          { q: "Do hero videos hurt SEO if optimized properly?", a: "No—lightweight muted local MP4s paired with clean posters and descriptive headings load smoothly without blocking Core Web Vitals." },
          { q: "What triggers Cumulative Layout Shift most often?", a: "Images or carousels rendered without fixed aspect-ratio or explicit height sizing as the page streams in." }
        ]
      },
      {
        cat: "Product UI",
        readTime: "6 min read",
        title: "Simplifying complex capabilities with interactive showcase components",
        img: "assets/images/insights/insight_08.webp",
        lead: "Letting prospects explore branding, web engineering, creative direction, and marketing clearly without wall-of-text fatigue.",
        takeaways: [
          "Progressive disclosure lets buyers dig into services relevant to them in one click.",
          "Synchronized visual stages turn abstract capabilities into tangible preview moments.",
          "Clean hover mega menus route returning visitors straight to target industries."
        ],
        intro: "Full-service agencies and multi-disciplinary B2B companies often face a communication hurdle: explain too little and prospects underestimate what you deliver; dump everything onto one page and readers tune out immediately.",
        h1: "1. Progressive disclosure keeps pages scannable",
        p1a: "Paired two-column service switchers—number-indexed accordions on the right paired cleanly with visual stage previews on the left—let buyers scan high-level pillars rapidly while expanding tags and outcomes only for the service they need right now.",
        p1b: "Similarly, organized desktop mega menus and responsive mobile drawer accordions surface deep capabilities without crowding the primary navbar.",
        quote: "Good UI architecture respects the buyer's attention—clear simplicity upfront with rich detail one tap away.",
        h2: "2. Consistency patterns that build subconscious ease",
        p2a: "Small interface details multiply usability across every page:",
        bullets: [
          "Use uniform button shapes, clear chevron affordances, and one primary accent hue (#0058FF) across interactive states.",
          "Ensure hover triggers and direct click events cooperate cleanly without race-condition flickering.",
          "Provide dedicated deep-dive views (Services, Industries, Reviews, FAQ, Quote Planner) for buyers ready to inspect detail."
        ],
        h3: "3. Reducing bounce rate among mobile decision-makers",
        p3a: "Over half of commercial research begins on mobile during brief windows between meetings. Smooth slide drawers and readable card hierarchies turn mobile visits into genuine enquiries.",
        p3b: "Pair streamlined navigation with instant WhatsApp and tap-to-call triggers so mobile visitors always control how they reach out.",
        conclusion: "Trim redundant text blocks across your landing pages in favor of crisp interactive cards, expandable FAQs, and targeted pathways.",
        intro2: "B2B buyers rarely read dense multi-paragraph brochures cover to cover on first visit—they skim headings, open sections relevant to their problem, and seek immediate clarity.",
        p1c: "Well-crafted progressive UI components guide exploration naturally while keeping visual hierarchy relaxed and uncrowded.",
        matrixBefore: "Wall-of-text capability lists, disconnected links burying key industries, and sluggish hover menus without smooth mobile equivalents.",
        matrixAfter: "Synced interactive service showcases, organized hover mega menus, clean sector cards, and responsive mobile accordions.",
        h3sub: "Accessible interactive UI without bloat",
        p3c: "Clean button semantics, keyboard focus clarity, clear active indicator transitions, and predictable spacing ensure every interactive control feels intuitive immediately.",
        h4: "4. UI architecture rollout roadmap",
        p4intro: "Simplify complex service offerings into high-clarity user journeys:",
        roadmap: [
          { phase: "Information hierarchy", detail: "Group capabilities under 4–5 memorable pillars paired with target industry pathways." },
          { phase: "Interactive stages", detail: "Build responsive service switchers, filterable portfolio/review grids, and structured FAQs." },
          { phase: "Continuous polish", detail: "Review user scroll depth and navigation clicks to spotlight most-requested pages in top nav." }
        ],
        p4outro: "Streamlined exploration reduces friction across desktop decision-makers and mobile researchers alike.",
        faqs: [
          { q: "Are interactive service accordions bad for SEO?", a: "No—when descriptive text lives cleanly inside semantic HTML DOM panels, search engines index every capability accurately." },
          { q: "How many top-level items should sit in a desktop header?", a: "Keeping five to six clean top-level links centered with focused mega menus keeps navigation legible and calm." },
          { q: "What belongs alongside desktop navigation CTAs?", a: "A single high-contrast project action alongside direct tap-to-call UK phone access." }
        ]
      },
      {
        cat: "Brand refresh",
        readTime: "6 min read",
        title: "When to modernize an established business without losing recognition",
        img: "assets/images/insights/insight_09.webp",
        lead: "Strategic evolution steps that sharpen market positioning and SEO while protecting hard-earned commercial equity.",
        takeaways: [
          "Evolutionary refreshes outperform shock rebrands for established UK service and trade businesses.",
          "Preserve core recognizable name equity while upgrading typography, photography, and web UX.",
          "Always pair visual launches with strict 301 redirect mapping so existing rankings stay intact."
        ],
        intro: "Established companies often hesitate before refreshing an ageing website or brand identity out of understandable concern: loyal customers already recognize who they are. Done thoughtfully, however, modernizing sharpens credibility while keeping every ounce of local reputation.",
        h1: "1. Auditing what equity to preserve versus modernize",
        p1a: "Before redesigning anything, separate trusted assets (business name, core brand mark geometry, customer reviews, high-ranking URLs) from bottlenecks (dated fonts, crowded navigation, blurry stock photography, slow mobile layout).",
        p1b: "Refining spacing, elevating typography, and upgrading portfolio photography modernizes perception immediately without alienating loyal clients.",
        quote: "The smartest refreshes make long-time customers proud of your growth while instantly winning over brand-new buyers.",
        h2: "2. Protecting organic search equity during redesigns",
        p2a: "Never launch a cleaner domain design without safeguarding existing search traffic:",
        bullets: [
          "Crawl and document every live indexing URL and top organic landing page prior to staging cutover.",
          "Map clean 301 redirects for any restructured service or blog routes.",
          "Preserve and enrich metadata, Open Graph assets, and LocalBusiness / FAQ schema markup."
        ],
        h3: "3. Communicating the upgrade across channels",
        p3a: "Once your upgraded digital home goes live, coordinate updated email signatures, WhatsApp business profiles, Google listings, and fresh Instagram/Facebook case showcases.",
        p3b: "Unified momentum signals growth and professionalism to past leads and referrals alike.",
        conclusion: "Modernize selectively—keep the reputation you earned over years of service while upgrading every customer touchpoint to match today's standards.",
        intro2: "Established regional firms bring decades of real-world capability to the table—their websites should reflect that stature rather than looking stuck in an earlier era.",
        p1c: "Preserving familiar name recognition while elevating layout craft, visual assets, and mobile UX captures modern buyers without confusing existing clients.",
        matrixBefore: "Total risky rip-and-replace breaking URLs and customer familiarity, or indefinite stagnation losing younger commercial buyers.",
        matrixAfter: "Disciplined evolutionary refresh: crisp Manrope typography, sharp portfolio visuals, strict 301 preservation, and structured conversion flows.",
        h3sub: "Maintaining trust during transition",
        p3c: "Updating case photography, gathering fresh client testimonials, and cleaning mobile spacing deliver transformative credibility boosts far faster than full organizational renames.",
        h4: "4. Safe modernization & SEO cutover roadmap",
        p4intro: "Protect years of domain authority through careful launch execution:",
        roadmap: [
          { phase: "Asset & URL preservation", detail: "Lock high-performing organic URLs, review trust badges, and core recognizable brand elements." },
          { phase: "Editorial UI upgrade", detail: "Rebuild responsive grids, sharpen typography, and optimize page speed and schema." },
          { phase: "Cutover & announce", detail: "Verify zero broken routes post-launch and showcase upgraded work across LinkedIn, Instagram, and email." }
        ],
        p4outro: "Measured refreshes keep loyal customers proud while commanding stronger budgets from new commercial enquiries.",
        faqs: [
          { q: "Can we refresh our website without changing our logo?", a: "Yes—upgraded typography, sharper contrast, genuine photography, and structured layouts transform perception even when your core emblem stays intact." },
          { q: "How do you prevent SEO drops during a redesign?", a: "Every legacy URL is mapped carefully prior to cutover with exact 301 redirects, upgraded metadata, and verified Search Console checks." },
          { q: "How soon do modern refreshes start paying back?", a: "Stronger enquiry quality and clearer mobile conversion rates often become visible within weeks of launch." }
        ]
      },
      {
        cat: "Studio process",
        readTime: "7 min read",
        title: "Inside our end-to-end process from discovery sprint to post-launch",
        img: "assets/images/insights/insight_10.webp",
        lead: "How Blackroc Agency collaborates with UK and international businesses across strategy, design, custom build, launch, and care.",
        takeaways: [
          "Transparent scope planning and fixed project milestones eliminate surprise agency timelines.",
          "Integrated design, SEO copywriting, and engineering ship faster without multi-agency friction.",
          "Proactive post-launch UK support keeps speed, content, and conversions sharp long-term."
        ],
        intro: "Great creative work thrives on clarity. When clients know exactly what stage a build is in, who owns deliverables, and what each milestone unlocks, projects launch smoother, faster, and stronger commercially.",
        h1: "1. Stage 01 — Commercial discovery & scope alignment",
        p1a: "Every engagement starts by understanding revenue priorities, target regions, buyer objections, and existing search visibility—whether initiated via our 5-step quote planner or a direct consultation call from Preston.",
        p1b: "From there, we map clear page architecture, copy pillars, and visual direction upfront so everyone moves toward clear measurable goals.",
        quote: "Predictable milestones and honest UK communication turn stressful website rebuilds into rewarding strategic partnerships.",
        h2: "2. Stage 02 — Design systems, SEO copy & engineering",
        p2a: "Inside the Blackroc studio, brand identity, responsive UI design, technical engineering, and search structure develop side-by-side:",
        bullets: [
          "High-contrast editorial design reviews across desktop and mobile before full build lock-in.",
          "Clean frontend HTML/CSS/JS tuned for fast load times, clear CTAs, and Local SEO readiness.",
          "End-to-end testing of forms, interactive accordions, sliders, and WhatsApp/phone routing.",
          "100% client ownership of final domains, source code, branding files, and content assets."
        ],
        h3: "3. Stage 03 — Launch validation & ongoing UK support",
        p3a: "Launch day includes final metadata verification, favicon/OG social preview testing, analytics checkouts, and zero-downtime deployment.",
        p3b: "Beyond launch, clients stay supported through routine hosting care, landing page additions, creative social assets, and reputation growth campaigns.",
        conclusion: "Ready to plan a stress-free website, rebrand, or growth push? Launch our 5-step project planner or contact our Preston studio at 13 Carr Street, Preston, PR1 4HR directly.",
        intro2: "Whether partnering with an expanding construction contractor, specialist clinic, or ambitious UK e-commerce retailer, clear process eliminates guesswork from initial scoping through launch day care.",
        p1c: "One accountable UK studio team handling strategy, visual design, copywriting, custom code, and SEO readiness means nothing gets lost between handovers.",
        matrixBefore: "Vague open-ended retainers, hidden revision fees, slow freelance handovers, and unsupported site drops post-launch.",
        matrixAfter: "Structured 5-step quote scoping, transparent milestone previews, custom QA verification across mobile/desktop, and continuous UK care.",
        h3sub: "Clear communication from Preston studio",
        p3c: "Direct access to the designers and developers building your platform—by phone, WhatsApp, or scheduled review calls—keeps launches crisp, collaborative, and grounded in commercial outcomes.",
        h4: "4. Blackroc studio collaboration roadmap",
        p4intro: "What working alongside our Preston studio looks like from brief to scale:",
        roadmap: [
          { phase: "Scope & UX blueprint", detail: "Align business objectives, regional target audiences, sitemap structure, and project milestones upfront." },
          { phase: "Iterative studio build", detail: "Design systems, SEO copy, and responsive frontend development tested live across real devices." },
          { phase: "Launch & ongoing care", detail: "Metadata/OG verification, clean deployment, hosting peace of mind, and ongoing growth campaigns." }
        ],
        p4outro: "Start with our interactive project planner to outline your goals in under 60 seconds and receive a transparent proposal within one working day.",
        faqs: [
          { q: "How do I start a project with Blackroc Agency?", a: "Complete our quick 5-step quote wizard on Start a project, message us on WhatsApp, or call our Preston studio on +44 7337 135036." },
          { q: "Do you work outside Lancashire and Preston?", a: "Yes—while proudly based in Preston, UK, we partner seamlessly with ambitious businesses across the UK and internationally." },
          { q: "What happens once my new website goes live?", a: "We offer flexible managed UK hosting, technical monitoring, SEO content additions, and creative social support so your site keeps improving." }
        ]
      }
    );

    const params = new URLSearchParams(window.location.search);
    const idParam = Math.max(1, Math.min(10, parseInt(params.get("id") || "1", 10) || 1));
    const art = essays[idParam - 1];

    document.title = `${art.title} | Blackroc Agency`;
    postTitleEl.textContent = art.title;
    const metaDescEl = document.querySelector('meta[name="description"]');
    if (metaDescEl) metaDescEl.setAttribute("content", art.lead);
    const crumb = document.getElementById("post-category-crumb");
    if (crumb) crumb.textContent = art.cat;
    const heroImg = document.getElementById("post-hero-img");
    if (heroImg) { heroImg.src = art.img; heroImg.alt = art.title; }

    const bodyEl = document.getElementById("post-body");
    if (bodyEl) {
      bodyEl.innerHTML = buildRichEssay(art);
      const wordCount = (bodyEl.innerText || "").trim().split(/\s+/).filter(Boolean).length;
      const calcMinutes = Math.max(6, Math.round(wordCount / 115));
      const rtEl = document.getElementById("post-read-time");
      if (rtEl) rtEl.textContent = `${calcMinutes} min read (${wordCount} words)`;
    }

    const oldLd = document.getElementById("dynamic-article-schema");
    if (oldLd) oldLd.remove();
    const ldScript = document.createElement("script");
    ldScript.id = "dynamic-article-schema";
    ldScript.type = "application/ld+json";
    ldScript.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Article",
      "headline": art.title,
      "description": art.lead,
      "articleSection": art.cat,
      "image": `https://blackrocagency.co.uk/${art.img}`,
      "author": { "@type": "Organization", "name": "Blackroc Agency" },
      "publisher": {
        "@type": "Organization",
        "name": "Blackroc Agency",
        "logo": { "@type": "ImageObject", "url": "https://blackrocagency.co.uk/assets/images/blackroc-logo.png" }
      }
    });
    document.head.appendChild(ldScript);

    const prevIdx = idParam === 1 ? 10 : idParam - 1;
    const nextIdx = idParam === 10 ? 1 : idParam + 1;
    const pLink = document.getElementById("post-prev-link");
    const nLink = document.getElementById("post-next-link");
    if (pLink) pLink.href = `post?id=${prevIdx}`;
    if (nLink) nLink.href = `post?id=${nextIdx}`;
  }

  // --------------------------------------------------------------------------
  // 16. ADVANCED GSAP 3 + SCROLLTRIGGER & MOTION ENGINE (HOME + INNER PAGES)
  // --------------------------------------------------------------------------
  (function initGSAPScrollEngine() {
    if (typeof window.gsap === "undefined") return;
    const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const gsap = window.gsap;
    const hasST = typeof window.ScrollTrigger !== "undefined";
    if (hasST) {
      gsap.registerPlugin(window.ScrollTrigger);
    }

    // 16a. Fixed Top Glowing Cobalt Scroll Progress Ribbon + Glow Tip
    if (hasST && !document.getElementById("gsap-scroll-bar")) {
      const bar = document.createElement("div");
      bar.id = "gsap-scroll-bar";
      bar.setAttribute("aria-hidden", "true");
      bar.style.cssText = "position:fixed;top:0;left:0;right:0;height:3px;z-index:9999;pointer-events:none;transform-origin:left center;transform:scaleX(0);background:linear-gradient(90deg,#0058FF 0%,#00d2ff 60%,#ffffff 100%);box-shadow:0 0 14px rgba(0,88,255,0.75);";
      document.body.appendChild(bar);
      gsap.to(bar, {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: document.documentElement,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.1
        }
      });
    }

    // 16b. Staggered Masked Hero Entrance Choreography (Clip Reveal + Glow Drift)
    const heroSec = document.querySelector("main > section:first-of-type");
    if (heroSec) {
      const heroGlow = heroSec.querySelector("div[aria-hidden='true'][style*='radial-gradient']");
      if (heroGlow) {
        gsap.to(heroGlow, {
          scale: 1.12,
          opacity: 0.9,
          xPercent: 2,
          yPercent: -3,
          duration: 4.8,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut"
        });
      }

      const heroTitle = heroSec.querySelector("h1");
      if (heroTitle) {
        gsap.fromTo(
          heroTitle,
          { y: 52, skewY: 2.2, opacity: 0, clipPath: "inset(0 0 100% 0)" },
          { y: 0, skewY: 0, opacity: 1, clipPath: "inset(0 0 0% 0)", duration: 0.95, ease: "power4.out", clearProps: "transform,opacity,clipPath" }
        );
      }

      const heroSecondary = heroSec.querySelectorAll("nav[aria-label='Breadcrumb'], h1 + p, h1 ~ div, .header-cta-btn");
      if (heroSecondary.length) {
        gsap.from(heroSecondary, {
          y: 28,
          opacity: 0,
          duration: 0.8,
          delay: 0.16,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity"
        });
      }
    }

    // 16c. Real Magnetic Velocity Pull + Interactive 3D Perspective Card Tilt (Desktop)
    const canHover = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (canHover) {
      document.querySelectorAll(".bk-pill-btn, .why-nav-btn, .insights-prev, .insights-next").forEach((el) => {
        const qx = gsap.quickTo(el, "x", { duration: 0.32, ease: "power3.out" });
        const qy = gsap.quickTo(el, "y", { duration: 0.32, ease: "power3.out" });
        el.addEventListener("mousemove", (e) => {
          const r = el.getBoundingClientRect();
          const dx = ((e.clientX - r.left) / r.width - 0.5) * 8;
          const dy = ((e.clientY - r.top) / r.height - 0.5) * 6;
          qx(dx);
          qy(dy);
        });
        el.addEventListener("mouseleave", () => {
          qx(0);
          qy(0);
        });
      });

      document.querySelectorAll("#why-blackroc .why-card, #team article, #why-choose .grid > div, #process .grid > div").forEach((card) => {
        const rx = gsap.quickTo(card, "rotationX", { duration: 0.35, ease: "power2.out" });
        const ry = gsap.quickTo(card, "rotationY", { duration: 0.35, ease: "power2.out" });
        card.style.transformStyle = "preserve-3d";
        card.addEventListener("mousemove", (e) => {
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          gsap.set(card, { transformPerspective: 900 });
          rx(-py * 7);
          ry(px * 8);
        });
        card.addEventListener("mouseleave", () => {
          rx(0);
          ry(0);
        });
      });
    }

    if (!hasST) return;
    const ScrollTrigger = window.ScrollTrigger;

    // 16d. Homepage Hero Video Parallax & Atmospheric Fade Scrub
    const heroVid = document.getElementById("hero-bg-video");
    if (heroVid && heroSec) {
      gsap.to(heroVid, {
        scale: 1.12,
        yPercent: 10,
        ease: "none",
        scrollTrigger: {
          trigger: heroSec,
          start: "top top",
          end: "bottom top",
          scrub: 0.75
        }
      });
      const heroCopyBox = heroSec.querySelector(".site-full-grid-inner");
      if (heroCopyBox) {
        gsap.to(heroCopyBox, {
          y: -58,
          opacity: 0.25,
          ease: "none",
          scrollTrigger: {
            trigger: heroSec,
            start: "top top",
            end: "bottom top",
            scrub: 0.55
          }
        });
      }
    }

    // 16e. Masked Typography Clip-Wipe Reveals on All Section Headings + Eyebrow Tracking Animation
    gsap.utils.toArray("main section:not(:first-of-type) h2").forEach((h2) => {
      gsap.fromTo(
        h2,
        { y: 40, skewY: 1.8, opacity: 0, clipPath: "inset(0 0 100% 0)" },
        {
          y: 0,
          skewY: 0,
          opacity: 1,
          clipPath: "inset(0 0 0% 0)",
          duration: 0.85,
          ease: "power4.out",
          clearProps: "transform,opacity,clipPath",
          scrollTrigger: { trigger: h2, start: "top 91%", once: true }
        }
      );
    });

    // Section Divider Line Drawing Reveal
    gsap.utils.toArray("main section div.h-px").forEach((line) => {
      gsap.from(line, {
        scaleX: 0,
        transformOrigin: "left center",
        duration: 0.9,
        ease: "power3.inOut",
        clearProps: "transform",
        scrollTrigger: { trigger: line, start: "top 93%", once: true }
      });
    });

    // 16f. Camera-Shutter Image Mask Reveals Across Case Studies, Industries, Services & Insights
    gsap.utils.toArray(".case-study-card, .industry-img-box, section#branding img, section#web-dev img, section#creative img, section#marketing img").forEach((box) => {
      gsap.fromTo(
        box,
        { clipPath: "inset(10% 0% 10% 0% round 16px)", opacity: 0.4 },
        {
          clipPath: "inset(0% 0% 0% 0% round 16px)",
          opacity: 1,
          duration: 0.9,
          ease: "power3.out",
          clearProps: "clipPath,opacity",
          scrollTrigger: { trigger: box, start: "top 90%", once: true }
        }
      );
    });

    // 16g. Opposing Scroll-Scrub Parallax on Client Review Marquee Rows (Homepage)
    const revRowLeft = document.querySelector("#reviews-section .review-track-left");
    const revRowRight = document.querySelector("#reviews-section .review-track-right");
    const revSec = document.getElementById("reviews-section");
    if (revSec && revRowLeft && revRowRight) {
      gsap.fromTo(revSec.querySelector(".reviews-marquee-wrap"), { opacity: 0, y: 28 }, {
        opacity: 1, y: 0, duration: 0.8, ease: "power3.out", clearProps: "transform,opacity",
        scrollTrigger: { trigger: revSec, start: "top 86%", once: true }
      });
      gsap.to(revSec.querySelectorAll(".review-track"), {
        y: (i) => (i === 0 ? -8 : 8),
        ease: "none",
        scrollTrigger: { trigger: revSec, start: "top bottom", end: "bottom top", scrub: 1 }
      });
    }

    // 16h. Numeric Counter Animation on Stat Numbers (About Page Metrics)
    document.querySelectorAll("#story .text-\\[36px\\], #story .sm\\:text-\\[44px\\]").forEach((el) => {
      const txt = el.textContent.trim();
      const numMatch = txt.match(/^(\d+(?:\.\d+)?)(.*)$/);
      if (!numMatch) return;
      const targetVal = parseFloat(numMatch[1]);
      const suffix = numMatch[2] || "";
      const decimals = numMatch[1].includes(".") ? 1 : 0;
      const state = { val: 0 };
      ScrollTrigger.create({
        trigger: el,
        start: "top 90%",
        once: true,
        onEnter: () => {
          gsap.to(state, {
            val: targetVal,
            duration: 1.35,
            ease: "power2.out",
            onUpdate: () => {
              el.textContent = (decimals ? state.val.toFixed(1) : Math.round(state.val)) + suffix;
            }
          });
        }
      });
    });

    // 16i. Responsive MatchMedia Directional Split & Dual-Column Asynchronous Parallax
    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px)", () => {
      // Homepage Portfolio Cards: alternating depth entrance + dual-column masonry parallax scrub
      gsap.utils.toArray("#portfolio article").forEach((card, i) => {
        const isEven = i % 2 === 1;
        gsap.from(card, {
          y: isEven ? 70 : 45,
          x: isEven ? 28 : -28,
          scale: 0.96,
          opacity: 0,
          duration: 0.88,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: card, start: "top 90%", once: true }
        });
      });

      // Right-column masonry offset scrub on wide XL screens (1280px+)
      if (window.innerWidth >= 1280) {
        gsap.utils.toArray("#portfolio .grid > article:nth-child(even)").forEach((evenCard) => {
          gsap.fromTo(
            evenCard,
            { y: 24 },
            {
              y: -24,
              ease: "none",
              scrollTrigger: {
                trigger: "#portfolio",
                start: "top bottom",
                end: "bottom top",
                scrub: 1.2
              }
            }
          );
        });
      }

      // Industries Rows: crisp opposing slide + gentle depth
      gsap.utils.toArray("#industries article, main section article[id]").forEach((row, i) => {
        gsap.from(row, {
          x: i % 2 === 0 ? -44 : 44,
          y: 20,
          opacity: 0,
          duration: 0.85,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: row, start: "top 90%", once: true }
        });
      });

      // Services Page Sections: alternating directional reveals
      gsap.utils.toArray("section#branding, section#web-dev, section#creative, section#marketing").forEach((sec, idx) => {
        const cols = sec.querySelectorAll(".grid > div");
        if (cols.length >= 2) {
          gsap.from(cols[0], {
            x: idx % 2 === 0 ? -48 : 48,
            opacity: 0,
            duration: 0.85,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: sec, start: "top 86%", once: true }
          });
          gsap.from(cols[1], {
            x: idx % 2 === 0 ? 48 : -48,
            opacity: 0,
            duration: 0.85,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: sec, start: "top 86%", once: true }
          });
        }
      });

      // Split Contact, Quote Wizard, Story & Timeline Columns
      [
        "#home-contact .grid",
        "section#story .grid",
        "section#timeline .grid",
        "main section:nth-of-type(2) .grid:has(#contact-page-form)",
        "main section:nth-of-type(2) .grid:has(#quote-wizard-card)"
      ].forEach((sel) => {
        const g = document.querySelector(sel);
        if (!g) return;
        const ch = Array.from(g.children);
        if (ch.length >= 2) {
          gsap.from(ch[0], {
            x: -44,
            opacity: 0,
            duration: 0.85,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: g, start: "top 88%", once: true }
          });
          gsap.from(ch[1], {
            x: 44,
            opacity: 0,
            duration: 0.85,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: g, start: "top 88%", once: true }
          });
        }
      });
    });

    mm.add("(max-width: 767px)", () => {
      gsap.utils.toArray("#portfolio article, #industries article, main section article[id], #home-contact .grid > div").forEach((el) => {
        gsap.from(el, {
          y: 34,
          scale: 0.98,
          opacity: 0,
          duration: 0.72,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: el, start: "top 92%", once: true }
        });
      });
    });

    // 16j. 3D-Perspective Card Batches Across Grid Blocks
    [
      "#why-blackroc .why-card",
      "#services .service-accordion-item",
      "#faq .faq-item",
      "#team article",
      "#why-choose .grid > div",
      "#process .grid > div",
      "#technologies .grid > div"
    ].forEach((sel) => {
      const els = gsap.utils.toArray(sel);
      if (!els.length) return;
      ScrollTrigger.batch(els, {
        start: "top 92%",
        once: true,
        onEnter: (batch) => {
          gsap.fromTo(
            batch,
            { y: 42, rotationX: 8, transformPerspective: 950, scale: 0.95, opacity: 0 },
            {
              y: 0,
              rotationX: 0,
              scale: 1,
              opacity: 1,
              duration: 0.78,
              stagger: 0.085,
              ease: "power3.out",
              clearProps: "transform,opacity"
            }
          );
        }
      });
    });

    // Safe motion-only stagger on filterable grids (never traps hidden tabs at opacity 0)
    ["#projects-page-grid .project-page-card", "#reviews-grid .review-card"].forEach((sel) => {
      const els = gsap.utils.toArray(sel);
      if (!els.length) return;
      ScrollTrigger.batch(els, {
        start: "top 94%",
        once: true,
        onEnter: (batch) => {
          gsap.fromTo(
            batch,
            { y: 30, scale: 0.97 },
            { y: 0, scale: 1, duration: 0.65, stagger: 0.06, ease: "power3.out", clearProps: "transform" }
          );
        }
      });
    });

    // Gentle idle floating motion on Why-Blackroc SVG icons
    gsap.utils.toArray("#why-blackroc .why-card svg").forEach((svg, idx) => {
      gsap.to(svg, {
        y: -5,
        duration: 2.3 + (idx % 3) * 0.4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
      });
    });

    // 16k. Deep Backdrop Parallax Scrub (#cta-section & #post-hero-img)
    gsap.utils.toArray("#cta-section img, #post-hero-img").forEach((img) => {
      gsap.fromTo(
        img,
        { scale: 1.14, yPercent: -6 },
        {
          scale: 1.0,
          yPercent: 6,
          ease: "none",
          scrollTrigger: {
            trigger: img,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.85
          }
        }
      );
    });

    // 16l. Signature Footer Column Cascade + Brand Logo Reveal
    const footerEl = document.getElementById("blackroc-footer");
    if (footerEl) {
      const fCols = footerEl.querySelectorAll(".footer-col");
      if (fCols.length) {
        gsap.from(fCols, {
          y: 30,
          opacity: 0,
          duration: 0.7,
          stagger: 0.07,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: footerEl, start: "top 92%", once: true }
        });
      }
      const fLogo = footerEl.querySelector(".footer-brand-logo");
      if (fLogo) {
        gsap.from(fLogo, {
          scale: 0.92,
          opacity: 0,
          duration: 0.75,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: fLogo, start: "top 96%", once: true }
        });
      }
    }
  })();

});
