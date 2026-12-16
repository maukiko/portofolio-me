
/* ==========================================================================
   Mauliddyah Evalyanti — Portfolio
   Vanilla JavaScript | No dependencies

   Features:
   - Header and mobile navigation
   - Placeholder to real image loading
   - Scroll reveal animation
   - Active navigation highlight
   - Timeline accordion
   - Project and organization detail dialog
   - Image enlargement and video player
   - Light / dark theme
   - CV version picker
   - Certificate horizontal slider
   ========================================================================== */

(function () {
  "use strict";

  /* ---------- Helpers ---------- */

  const $ = (selector, context = document) =>
    context.querySelector(selector);

  const $$ = (selector, context = document) =>
    Array.from(context.querySelectorAll(selector));


  /* ---------- Header ---------- */

  const header = $(".site-header");

  const onScroll = () => {
    if (!header) return;

    header.classList.toggle("scrolled", window.scrollY > 8);
  };

  onScroll();

  window.addEventListener("scroll", onScroll, {
    passive: true
  });


  /* ---------- Mobile Navigation ---------- */

  const toggle = $(".nav-toggle");
  const menu = $("#nav-menu");

  const setMenu = (open) => {
    if (!toggle || !menu) return;

    toggle.setAttribute("aria-expanded", String(open));
    menu.classList.toggle("open", open);
  };

  if (toggle && menu) {

    toggle.addEventListener("click", () => {
      const isOpen =
        toggle.getAttribute("aria-expanded") === "true";

      setMenu(!isOpen);
    });

    $$("a", menu).forEach((link) => {
      link.addEventListener("click", () => setMenu(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setMenu(false);
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 860) {
        setMenu(false);
      }
    });
  }


  /* ---------- Placeholder -> Real Image ---------- */

  /*
    HTML example:

    <div
      class="ph r-45"
      data-src="assets/images/creative/short-film-thumb.png"
      data-label="Short Film"
    >
      <span class="ph-tag">Video</span>
      <span class="ph-label">Short Film</span>
      <span class="play">...</span>
    </div>

    The script loads the actual image automatically.
  */

  function hydrate(root) {

    $$(".ph[data-src]:not([data-checked])", root).forEach((el) => {

      el.dataset.checked = "1";

      const imagePath = el.dataset.src;

      if (!imagePath) return;

      const img = new Image();

      img.alt = el.dataset.label || "";
      img.decoding = "async";

      img.onload = () => {

        // Add the real image to the placeholder.
        el.insertBefore(img, el.firstChild);

        // Activate image styling.
        el.classList.add("has-img");

        // Mark image as successfully loaded.
        el.dataset.real = "1";

        // IMPORTANT:
        // Keep the video play button visible.
        // Existing CSS hides all direct spans inside .ph.has-img.
        const playButton = $(".play", el);

        if (playButton) {
          playButton.style.display = "grid";
        }

      };

      img.onerror = () => {

        el.dataset.real = "0";

        console.warn(
          "[Portfolio] Image failed to load:",
          imagePath
        );

      };

      img.src = imagePath;

    });
  }

  // Load all images on the page.
  hydrate(document);


  /* ---------- Scroll Reveal ---------- */

  const reveals = $$(".reveal");

  if ("IntersectionObserver" in window) {

    const revealObserver = new IntersectionObserver(
      (entries) => {

        entries.forEach((entry) => {

          if (!entry.isIntersecting) return;

          entry.target.classList.add("in");

          revealObserver.unobserve(entry.target);

        });

      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -30px 0px"
      }
    );

    reveals.forEach((element) => {
      revealObserver.observe(element);
    });

  } else {

    reveals.forEach((element) => {
      element.classList.add("in");
    });

  }


  /* ---------- Active Navigation Highlight ---------- */

  const links = $$('.nav-menu ul a[href^="#"]');

  const targets = links
    .map((link) => $(link.getAttribute("href")))
    .filter(Boolean);

  if (
    targets.length &&
    "IntersectionObserver" in window
  ) {

    const navObserver = new IntersectionObserver(
      (entries) => {

        entries.forEach((entry) => {

          if (!entry.isIntersecting) return;

          links.forEach((link) => {

            const isActive =
              link.getAttribute("href") ===
              "#" + entry.target.id;

            link.classList.toggle("active", isActive);

          });

        });

      },
      {
        rootMargin: "-40% 0px -55% 0px"
      }
    );

    targets.forEach((target) => {
      navObserver.observe(target);
    });

  }


  /* ---------- Timeline Accordion ---------- */

  $$(".tl-item").forEach((item) => {

    const button = $(".tl-head", item);

    if (!button) return;

    button.addEventListener("click", () => {

      const isOpen = !item.classList.contains("open");

      item.classList.toggle("open", isOpen);

      button.setAttribute(
        "aria-expanded",
        String(isOpen)
      );

      if (isOpen) {
        hydrate(item);
      }

    });

    if (item.classList.contains("open")) {
      hydrate(item);
    }

  });


  /* ---------- In-page Jump Buttons ---------- */

  $$("[data-jump]").forEach((button) => {

    button.addEventListener("click", () => {

      const target = $(button.dataset.jump);

      if (!target) return;

      target.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });

    });

  });


  /* ---------- Detail Dialog: Projects & Organizations ---------- */

  const detailDialog = $("#detail-dialog");
  const detailBody = $("#detail-body");

  const cards = $$("[data-detail]");

  function showDetail(index) {

    if (!detailDialog || !detailBody) return;

    const card = cards[index];

    if (!card) return;

    const template = document.getElementById(
      card.dataset.detail
    );

    if (!template) return;

    // Store current card index.
    detailDialog.dataset.current = String(index);

    // Clear previous content.
    detailBody.innerHTML = "";

    // Insert selected template.
    detailBody.appendChild(
      template.content.cloneNode(true)
    );

    // Load images inside the dialog.
    hydrate(detailBody);

    const detailScroll = $(".detail-scroll", detailDialog);

    if (detailScroll) {
      detailScroll.scrollTop = 0;
    }

    // Previous / next navigation.
    const group = cards.filter(
      (item) => item.dataset.group === card.dataset.group
    );

    const position = group.indexOf(card);

    const previousButton = $("#d-prev");
    const nextButton = $("#d-next");

    if (previousButton) {

      previousButton.disabled = position <= 0;

      previousButton.dataset.target =
        position > 0
          ? String(cards.indexOf(group[position - 1]))
          : "";

      const label = $("span", previousButton);

      if (label) {
        label.textContent =
          position > 0
            ? group[position - 1].dataset.title || "Previous"
            : "Previous";
      }

    }

    if (nextButton) {

      nextButton.disabled =
        position >= group.length - 1;

      nextButton.dataset.target =
        position < group.length - 1
          ? String(cards.indexOf(group[position + 1]))
          : "";

      const label = $("span", nextButton);

      if (label) {
        label.textContent =
          position < group.length - 1
            ? group[position + 1].dataset.title || "Next"
            : "Next";
      }

    }

    if (!detailDialog.open) {
      detailDialog.showModal();
    }

  }


  // Open detail dialog.
  cards.forEach((card, index) => {

    const trigger = $("[data-open]", card) || card;

    trigger.addEventListener("click", (event) => {

      event.preventDefault();

      showDetail(index);

    });

  });


  // Previous / next buttons.
  ["d-prev", "d-next"].forEach((id) => {

    const button = document.getElementById(id);

    if (!button) return;

    button.addEventListener("click", () => {

      if (button.dataset.target === "") return;

      const targetIndex = Number(button.dataset.target);

      if (Number.isInteger(targetIndex)) {
        showDetail(targetIndex);
      }

    });

  });


  /* ---------- Media Dialog: Image & Video ---------- */

  const mediaDialog = $("#media-dialog");
  const mediaBody = $("#media-body");


  // Display enlarged image.
  function showImage(src, label, isReal) {

    if (!mediaDialog || !mediaBody) return;

    mediaBody.innerHTML = "";

    const figure = document.createElement("figure");

    if (isReal) {

      const img = new Image();

      img.src = src;
      img.alt = label;
      img.decoding = "async";

      figure.appendChild(img);

    } else {

      const missing = document.createElement("div");

      missing.className = "media-missing";

      const title = document.createElement("strong");
      const path = document.createElement("code");

      title.textContent = label + " (placeholder)";
      path.textContent = src;

      missing.appendChild(title);
      missing.appendChild(path);

      figure.appendChild(missing);

    }

    mediaBody.appendChild(figure);

    if (!mediaDialog.open) {
      mediaDialog.showModal();
    }

  }


  // Display and play video.

  /* ---------- Media Click Events ---------- */  

  // Display and play video.
  function showVideo(src, label, external) {
    if (external) {
      window.open(external, "_blank", "noopener,noreferrer");
      return;
    }

    if (!mediaDialog || !mediaBody) return;

    mediaBody.innerHTML = "";

    const figure = document.createElement("figure");
    figure.className = "media-video";

    // Google Drive uses an iframe embed.
    const isGoogleDrive =
      src.includes("drive.google.com/file/d/") ||
      src.includes("drive.google.com/uc");

    if (isGoogleDrive) {
      const iframe = document.createElement("iframe");

      iframe.src = src;
      iframe.title = label || "Portfolio video";
      iframe.allow =
        "autoplay; encrypted-media; picture-in-picture; fullscreen";
      iframe.allowFullscreen = true;
      iframe.loading = "lazy";

      iframe.style.width = "100%";
      iframe.style.aspectRatio = "16 / 9";
      iframe.style.border = "0";

      figure.appendChild(iframe);
    } else {
      // Keep support for regular MP4 video files.
      const video = document.createElement("video");

      video.controls = true;
      video.playsInline = true;
      video.preload = "metadata";
      video.src = src;
      video.setAttribute("aria-label", label);

      video.addEventListener("error", () => {
        mediaBody.innerHTML = "";

        const missing = document.createElement("div");
        missing.className = "media-missing";

        const title = document.createElement("strong");
        title.textContent = "Video belum dapat dimuat: " + label;

        const path = document.createElement("code");
        path.textContent = src;

        missing.appendChild(title);
        missing.appendChild(path);
        mediaBody.appendChild(missing);
      });

      figure.appendChild(video);
    }

    mediaBody.appendChild(figure);

    if (!mediaDialog.open) {
      mediaDialog.showModal();
    }

    // Play regular MP4 videos automatically when possible.
    const video = $("video", figure);

    if (video) {
      video.play().catch(() => {
        // Browser may require manual playback.
      });
    }
  }

  /* ---------- Media Click Events ---------- */

  document.addEventListener("click", (event) => {

    const target = event.target;

    if (!(target instanceof Element)) return;

    // Video cards.
    const videoCard = target.closest("[data-video]");

    if (videoCard) {

      event.preventDefault();

      showVideo(
        videoCard.dataset.video,
        videoCard.dataset.label || "Video",
        videoCard.dataset.external || ""
      );

      return;
    }

    // Standalone image placeholders.
    const imageCard = target.closest("button.ph[data-src]");

    if (imageCard) {

      showImage(
        imageCard.dataset.src,
        imageCard.dataset.label || "Image",
        imageCard.dataset.real === "1"
      );

    }

  });


  /* ---------- Dialog Close Behaviour ---------- */

  $$("dialog").forEach((dialog) => {

    // Close buttons.
    $$("[data-close]", dialog).forEach((button) => {

      button.addEventListener("click", () => {
        dialog.close();
      });

    });

    // Click outside dialog content.
    dialog.addEventListener("click", (event) => {

      if (event.target === dialog) {
        dialog.close();
      }

    });

  });


  // Stop video when media dialog closes.
  if (mediaDialog && mediaBody) {

    mediaDialog.addEventListener("close", () => {
      mediaBody.innerHTML = "";
    });

  }


  /* ---------- Theme: Light / Dark ---------- */

  const root = document.documentElement;

  const themeButton = $("[data-theme-toggle]");

  const themeMeta = $('meta[name="theme-color"]');


  // Read saved theme.
  const savedTheme = () => {

    try {
      return localStorage.getItem("theme");
    } catch (error) {
      return null;
    }

  };


  // Apply theme.
  function applyTheme(theme, save) {

    root.setAttribute("data-theme", theme);

    if (themeButton) {

      themeButton.setAttribute(
        "aria-label",
        theme === "dark"
          ? "Switch to light mode"
          : "Switch to dark mode"
      );

    }

    if (themeMeta) {

      themeMeta.setAttribute(
        "content",
        theme === "dark"
          ? "#10142a"
          : "#4d65e4"
      );

    }

    if (save) {

      try {
        localStorage.setItem("theme", theme);
      } catch (error) {
        // Local storage unavailable.
      }

    }

  }


  // Initialize current theme.
  applyTheme(
    root.getAttribute("data-theme") === "dark"
      ? "dark"
      : "light",
    false
  );


  // Theme toggle.
  if (themeButton) {

    themeButton.addEventListener("click", () => {

      const currentTheme =
        root.getAttribute("data-theme");

      applyTheme(
        currentTheme === "dark" ? "light" : "dark",
        true
      );

    });

  }


  // Follow system preference if no saved theme exists.
  try {

    const colorPreference = window.matchMedia(
      "(prefers-color-scheme: dark)"
    );

    colorPreference.addEventListener("change", (event) => {

      if (!savedTheme()) {

        applyTheme(
          event.matches ? "dark" : "light",
          false
        );

      }

    });

  } catch (error) {
    // System preference listener unavailable.
  }


  /* ---------- CV Version Picker ---------- */

  const cvDialog = $("#cv-dialog");

  if (cvDialog) {

    $$("[data-cv-open]").forEach((button) => {

      button.addEventListener("click", () => {

        setMenu(false);

        if (!cvDialog.open) {
          cvDialog.showModal();
        }

      });

    });

    $$("a.cv-opt", cvDialog).forEach((link) => {

      link.addEventListener("click", () => {

        setTimeout(() => {
          if (cvDialog.open) cvDialog.close();
        }, 200);

      });

    });

  }


  /* ---------- Certificate Rows: Horizontal Slider ---------- */

  $$(".cert-row").forEach((row) => {

    const track = $(".cert-track", row);

    const nextButton = $(".row-next", row);

    const previousButton = $(".row-prev", row);

    if (!track || !nextButton || !previousButton) {
      return;
    }


    // Synchronize arrow visibility.
    const sync = () => {

      nextButton.hidden =
        track.scrollLeft + track.clientWidth >=
        track.scrollWidth - 6;

      previousButton.hidden =
        track.scrollLeft <= 6;

    };


    // Scroll forward.
    nextButton.addEventListener("click", () => {

      track.scrollBy({
        left: track.clientWidth,
        behavior: "smooth"
      });

    });


    // Scroll backward.
    previousButton.addEventListener("click", () => {

      track.scrollBy({
        left: -track.clientWidth,
        behavior: "smooth"
      });

    });


    track.addEventListener("scroll", sync, {
      passive: true
    });

    window.addEventListener("resize", sync);

    window.addEventListener("load", sync);

    sync();

  });


  /* ---------- Certificate Multi-page Strips ---------- */

  $$("[data-strip]").forEach((box) => {

    const strip = $(".cert-strip", box);

    const previousButton = $(".strip-btn.prev", box);

    const nextButton = $(".strip-btn.next", box);

    const counter = $(".strip-count", box);

    if (
      !strip ||
      !previousButton ||
      !nextButton ||
      !counter
    ) {
      return;
    }

    const total = strip.children.length;

    if (!total) return;


    // Update page counter and button states.
    const update = () => {

      const width = strip.clientWidth || 1;

      const index = Math.min(
        total - 1,
        Math.max(
          0,
          Math.round(strip.scrollLeft / width)
        )
      );

      counter.textContent =
        (index + 1) + " / " + total;

      previousButton.disabled = index <= 0;

      nextButton.disabled = index >= total - 1;

    };


    previousButton.addEventListener("click", () => {

      strip.scrollBy({
        left: -strip.clientWidth,
        behavior: "smooth"
      });

    });


    nextButton.addEventListener("click", () => {

      strip.scrollBy({
        left: strip.clientWidth,
        behavior: "smooth"
      });

    });


    strip.addEventListener("scroll", update, {
      passive: true
    });

    window.addEventListener("resize", update);

    update();

  });


  /* ---------- Footer Year ---------- */

  $$("[data-year]").forEach((element) => {

    element.textContent = Math.max(
      2026,
      new Date().getFullYear()
    );

  });


  /* ---------- Initialization Complete ---------- */

  console.info(
    "[Portfolio] JavaScript initialized successfully."
  );

})();
