(() => {
  "use strict";

  const root = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  const toastEl = document.getElementById("toast");
  const yearEl = document.getElementById("currentYear");
  const printResumeBtn = document.getElementById("printResumeBtn");

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Toast helper
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 2400);
  }

  // Theme initialization & toggle
  const savedTheme = localStorage.getItem("portfolio-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = root.getAttribute("data-theme") === "light" ? "light" : "dark";
      const next = current === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("portfolio-theme", next);
      showToast(`Switched to ${next} mode`);
    });
  }

  // Mobile menu toggle
  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Print / Save PDF
  if (printResumeBtn) {
    printResumeBtn.addEventListener("click", () => {
      window.print();
    });
  }

  // Profile Picture handling (supports local profile.jpg OR in-browser upload saved in localStorage)
  const PHOTO_STORAGE_KEY = "portfolio-profile-photo";
  const profileAvatarRings = document.querySelectorAll(".avatar-ring");
  const photoUploadBtn = document.getElementById("photoUploadBtn");
  const photoUploadInput = document.getElementById("photoUploadInput");

  function applyProfilePhoto(src) {
    profileAvatarRings.forEach((ring) => {
      const img = ring.querySelector("img");
      if (!img) return;
      if (src) {
        img.src = src;
        ring.classList.add("has-photo");
      } else {
        ring.classList.remove("has-photo");
      }
    });
  }

  const savedPhoto = localStorage.getItem(PHOTO_STORAGE_KEY);
  if (savedPhoto) {
    applyProfilePhoto(savedPhoto);
  } else {
    profileAvatarRings.forEach((ring) => {
      const img = ring.querySelector("img");
      if (!img) return;
      if (img.complete && img.naturalWidth > 0) {
        ring.classList.add("has-photo");
        return;
      }
      img.addEventListener("load", () => {
        if (img.naturalWidth > 0) {
          ring.classList.add("has-photo");
        }
      });
      img.addEventListener("error", () => {
        ring.classList.remove("has-photo");
      });
    });
  }

  if (photoUploadBtn && photoUploadInput) {
    photoUploadBtn.addEventListener("click", () => {
      photoUploadInput.click();
    });

    photoUploadInput.addEventListener("change", () => {
      const file = photoUploadInput.files?.[0];
      if (!file) return;
      if (!file.type.startsWith("image/")) {
        showToast("Please select a valid image file.");
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === "string" ? reader.result : "";
        if (!result) return;
        try {
          localStorage.setItem(PHOTO_STORAGE_KEY, result);
        } catch {
          // Ignore quota errors for large images; still apply in current session
        }
        applyProfilePhoto(result);
        showToast("Profile photo updated!");
      };
      reader.readAsDataURL(file);
    });
  }

  // Auth / Login Home session handling
  const navAuthLink = document.getElementById("navAuthLink");
  const activeUser = localStorage.getItem("portfolio-user");

  if (navAuthLink && activeUser) {
    navAuthLink.textContent = `Logout (${activeUser})`;
    navAuthLink.href = "#";
    navAuthLink.title = "Sign out of your portfolio session";
    navAuthLink.addEventListener("click", (event) => {
      event.preventDefault();
      localStorage.removeItem("portfolio-user");
      showToast("Signed out");
      window.location.href = "login.html";
    });
  }

  const loginForm = document.getElementById("loginForm");
  const togglePasswordBtn = document.getElementById("togglePasswordBtn");
  const loginPasswordInput = document.getElementById("loginPassword");
  const loginStatus = document.getElementById("loginStatus");

  if (togglePasswordBtn && loginPasswordInput) {
    togglePasswordBtn.addEventListener("click", () => {
      const isPassword = loginPasswordInput.type === "password";
      loginPasswordInput.type = isPassword ? "text" : "password";
      togglePasswordBtn.textContent = isPassword ? "Hide" : "Show";
    });
  }

  if (loginForm) {
    loginForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const rawUser = document.getElementById("loginEmail")?.value.trim() || "";
      const password = loginPasswordInput?.value.trim() || "";

      if (!rawUser || password.length < 4) {
        if (loginStatus) {
          loginStatus.textContent = "Please enter your email/name and a password of at least 4 characters.";
        }
        return;
      }

      const displayName = rawUser.includes("@") ? rawUser.split("@")[0] : rawUser;
      const rememberMe = document.getElementById("rememberMe")?.checked ?? true;
      if (rememberMe) {
        localStorage.setItem("portfolio-user", displayName);
      } else {
        localStorage.removeItem("portfolio-user");
      }

      if (loginStatus) {
        loginStatus.textContent = `Welcome, ${displayName}! Redirecting to portfolio...`;
      }
      showToast(`Signed in as ${displayName}`);
      setTimeout(() => {
        window.location.href = "index.html";
      }, 650);
    });
  }

  // Copy to clipboard
  document.querySelectorAll(".copy-btn").forEach((button) => {
    button.addEventListener("click", async () => {
      const value = button.getAttribute("data-copy");
      if (!value) return;

      try {
        await navigator.clipboard.writeText(value);
        showToast(`Copied: ${value}`);
      } catch {
        const tempInput = document.createElement("input");
        tempInput.value = value;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand("copy");
        document.body.removeChild(tempInput);
        showToast(`Copied: ${value}`);
      }
    });
  });

  // Project category filter
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-filter") || "all";

      filterButtons.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");

      projectCards.forEach((card) => {
        const categories = (card.getAttribute("data-category") || "").split(" ");
        const shouldShow = filter === "all" || categories.includes(filter);
        card.classList.toggle("is-hidden", !shouldShow);
      });
    });
  });

  // Project Case Study Modal
  const modal = document.getElementById("projectModal");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const modalTitle = document.getElementById("modalTitle");
  const modalTools = document.getElementById("modalTools");
  const modalProblem = document.getElementById("modalProblem");
  const modalApproach = document.getElementById("modalApproach");
  const modalOutcome = document.getElementById("modalOutcome");

  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  document.querySelectorAll(".open-project-modal").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!modal) return;
      modalTitle.textContent = btn.getAttribute("data-title") || "";
      modalTools.textContent = btn.getAttribute("data-tools") || "";
      modalProblem.textContent = btn.getAttribute("data-problem") || "";
      modalApproach.textContent = btn.getAttribute("data-approach") || "";
      modalOutcome.textContent = btn.getAttribute("data-outcome") || "";
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      if (closeModalBtn) closeModalBtn.focus();
    });
  });

  if (closeModalBtn) {
    closeModalBtn.addEventListener("click", closeModal);
  }

  if (modal) {
    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        closeModal();
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal && !modal.hidden) {
      closeModal();
    }
  });

  // Contact form -> opens user's email client with pre-filled details
  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");

  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = document.getElementById("senderName")?.value.trim() || "";
      const email = document.getElementById("senderEmail")?.value.trim() || "";
      const message = document.getElementById("senderMessage")?.value.trim() || "";

      if (!name || !email || !message) {
        if (formStatus) {
          formStatus.textContent = "Please fill in your name, email, and message.";
        }
        return;
      }

      const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
      const body = encodeURIComponent(
        `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`
      );
      window.location.href = `mailto:shivamyadav0123457@gmail.com?subject=${subject}&body=${body}`;

      if (formStatus) {
        formStatus.textContent = "Opening your email client to send the message to Shivam.";
      }
      showToast("Email draft ready!");
    });
  }

  // Scroll reveal animation
  const revealElements = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealElements.forEach((el) => observer.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add("is-visible"));
  }
})();
