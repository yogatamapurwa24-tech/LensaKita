/* ==========================================================================
   LensaKita – Main Application Controller
   ========================================================================== */

window.LensaKita = window.LensaKita || {};

(function () {
  const { CATEGORIES, PHOTOS, Storage, Lightbox } = window.LensaKita;

  const INITIAL_VISIBLE_COUNT = 36;
  const LOAD_MORE_STEP = 12;

  const state = {
    view: "home", // 'home' | 'favorites'
    category: "All",
    search: "",
    sort: "featured", // 'featured' | 'newest' | 'popular'
    visibleCount: INITIAL_VISIBLE_COUNT
  };

  function showToast(message) {
    const container = document.getElementById("toastContainer");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(8px)";
      toast.style.transition = "all 0.25s ease";
      setTimeout(() => toast.remove(), 260);
    }, 2600);
  }
  window.LensaKita.showToast = showToast;

  function getFilteredPhotos() {
    const query = state.search.trim().toLowerCase();

    let list = PHOTOS.filter((photo) => {
      const matchCat = state.category === "All" || photo.category === state.category;
      const matchQuery =
        !query ||
        photo.title.toLowerCase().includes(query) ||
        photo.category.toLowerCase().includes(query) ||
        photo.description.toLowerCase().includes(query) ||
        photo.photographer.toLowerCase().includes(query);
      return matchCat && matchQuery;
    });

    if (state.sort === "newest") {
      list = [...list].sort((a, b) => new Date(b.date) - new Date(a.date));
    } else if (state.sort === "popular") {
      list = [...list].sort((a, b) => b.likes - a.likes);
    }

    return list;
  }

  function renderHeroFeatured() {
    const featured = PHOTOS.find((p) => p.featured) || PHOTOS[0];
    const card = document.getElementById("heroFeaturedCard");
    if (!card || !featured) return;

    card.innerHTML = `
      <img src="${featured.url}" alt="${featured.title}" />
      <div class="hero-featured-overlay">
        <span class="featured-badge">Editor's Choice · ${featured.category}</span>
        <h2 class="hero-featured-title">${featured.title}</h2>
        <div class="hero-featured-meta">
          <span>Foto oleh ${featured.photographer}</span>
          <span>Klik untuk perbesar &rarr;</span>
        </div>
      </div>
    `;

    card.onclick = () => Lightbox.open(featured.id, PHOTOS);
  }

  function renderCategories() {
    const grid = document.getElementById("categoriesGrid");
    const pills = document.getElementById("categoryPills");
    const footerCats = document.getElementById("footerCategories");

    if (grid) {
      grid.innerHTML = CATEGORIES.map((cat) => {
        const count = PHOTOS.filter((p) => p.category === cat.id).length;
        const activeClass = state.category === cat.id ? "active" : "";
        return `
          <article class="category-card ${activeClass}" data-category="${cat.id}" tabindex="0" role="button" aria-label="Filter kategori ${cat.name}">
            <img src="${cat.thumbnail}" alt="${cat.name}" loading="lazy" />
            <div class="category-card-overlay">
              <div class="category-card-name">${cat.name}</div>
              <div class="category-card-count">${count} Foto Terkurasi</div>
            </div>
          </article>
        `;
      }).join("");

      grid.querySelectorAll(".category-card").forEach((card) => {
        card.addEventListener("click", () => {
          const selected = card.dataset.category;
          setCategory(state.category === selected ? "All" : selected, true);
        });
      });
    }

    if (pills) {
      const allBtn = `<button type="button" class="pill-btn ${state.category === "All" ? "active" : ""}" data-category="All">Semua Kategori (${PHOTOS.length})</button>`;
      const catBtns = CATEGORIES.map((cat) => {
        const active = state.category === cat.id ? "active" : "";
        return `<button type="button" class="pill-btn ${active}" data-category="${cat.id}">${cat.name}</button>`;
      }).join("");

      pills.innerHTML = allBtn + catBtns;
      pills.querySelectorAll(".pill-btn").forEach((btn) => {
        btn.addEventListener("click", () => setCategory(btn.dataset.category, false));
      });
    }

    if (footerCats && !footerCats.dataset.initialized) {
      footerCats.innerHTML = CATEGORIES.map(
        (cat) => `<li><button type="button" data-footer-cat="${cat.id}">${cat.name}</button></li>`
      ).join("");
      footerCats.dataset.initialized = "true";

      footerCats.querySelectorAll("button").forEach((btn) => {
        btn.addEventListener("click", () => {
          switchView("home");
          setCategory(btn.dataset.footerCat, true);
        });
      });
    }
  }

  function createPhotoCardHTML(photo, index) {
    const isFav = Storage.isFavorite(photo.id);
    const delay = Math.min((index % 12) * 0.035, 0.42);

    return `
      <article class="photo-card" data-photo-id="${photo.id}" style="animation-delay: ${delay}s;">
        <div class="photo-media ratio-${photo.ratio}">
          <div class="skeleton-loader"></div>
          <img
            src="${photo.url}"
            alt="${photo.title}"
            loading="lazy"
            onload="this.parentElement.classList.add('loaded')"
            onerror="window.LensaKita.handleImageError(this, '${photo.title.replace(/'/g, "\'")}', '${photo.category}')"
          />
          <div class="photo-overlay">
            <div class="photo-overlay-top">
              <span class="photo-cat-tag">${photo.category}</span>
              <button
                type="button"
                class="card-fav-btn ${isFav ? "active" : ""}"
                data-fav-id="${photo.id}"
                aria-label="Simpan ${photo.title} ke favorit"
                title="${isFav ? "Hapus dari Favorit" : "Simpan ke Favorit"}"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                </svg>
              </button>
            </div>
            <div class="photo-overlay-bottom">
              <h3 class="photo-card-title">${photo.title}</h3>
              <div class="photo-card-meta">
                <span>${photo.photographer}</span>
                <span>&hearts; ${photo.likes}</span>
              </div>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  window.LensaKita.handleImageError = function (imgEl, title, category) {
    const media = imgEl.parentElement;
    if (!media) return;
    media.classList.add("loaded");
    imgEl.style.display = "none";

    if (!media.querySelector(".photo-error-state")) {
      const errDiv = document.createElement("div");
      errDiv.className = "photo-error-state";
      errDiv.innerHTML = `
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <rect x="3" y="3" width="18" height="18" rx="2"></rect>
          <circle cx="8.5" cy="8.5" r="1.5"></circle>
          <polyline points="21 15 16 10 5 21"></polyline>
        </svg>
        <span>${title}</span>
        <small>${category}</small>
      `;
      media.appendChild(errDiv);
    }
  };

  function bindCardEvents(container, sourceList) {
    container.querySelectorAll(".photo-card").forEach((card) => {
      card.addEventListener("click", (e) => {
        const favBtn = e.target.closest(".card-fav-btn");
        if (favBtn) {
          e.stopPropagation();
          handleToggleFavorite(Number(favBtn.dataset.favId));
          return;
        }
        Lightbox.open(Number(card.dataset.photoId), sourceList);
      });
    });
  }

  function renderGallery() {
    const grid = document.getElementById("masonryGrid");
    const emptyState = document.getElementById("galleryEmptyState");
    const loadMoreWrap = document.getElementById("loadMoreWrap");
    const loadMoreHint = document.getElementById("loadMoreHint");
    const resultSummary = document.getElementById("resultSummary");

    if (!grid) return;

    const filtered = getFilteredPhotos();
    const visibleItems = filtered.slice(0, state.visibleCount);

    if (resultSummary) {
      const catLabel = state.category === "All" ? "semua kategori" : `kategori <strong>${state.category}</strong>`;
      const queryLabel = state.search.trim() ? ` untuk kata kunci "<strong>${escapeHTML(state.search.trim())}</strong>"` : "";
      resultSummary.innerHTML = `Menampilkan <strong>${visibleItems.length}</strong> dari <strong>${filtered.length}</strong> foto (${catLabel}${queryLabel})`;
    }

    if (filtered.length === 0) {
      grid.innerHTML = "";
      emptyState.style.display = "block";
      loadMoreWrap.style.display = "none";
      return;
    }

    emptyState.style.display = "none";
    grid.innerHTML = visibleItems.map((photo, idx) => createPhotoCardHTML(photo, idx)).join("");
    bindCardEvents(grid, filtered);

    if (visibleItems.length < filtered.length) {
      loadMoreWrap.style.display = "flex";
      const remaining = filtered.length - visibleItems.length;
      loadMoreHint.textContent = `Masih tersedia ${remaining} foto berkualitas tinggi lainnya`;
    } else {
      loadMoreWrap.style.display = "none";
    }
  }

  function renderFavoritesPage() {
    const favGrid = document.getElementById("favoritesMasonryGrid");
    const favEmpty = document.getElementById("favoritesEmptyState");
    const favCountText = document.getElementById("favoritesCountText");
    if (!favGrid) return;

    const favIds = Storage.getFavorites();
    const favPhotos = PHOTOS.filter((p) => favIds.includes(p.id));

    if (favCountText) {
      favCountText.textContent = `${favPhotos.length} Foto Tersimpan`;
    }

    if (favPhotos.length === 0) {
      favGrid.innerHTML = "";
      favEmpty.style.display = "block";
      return;
    }

    favEmpty.style.display = "none";
    favGrid.innerHTML = favPhotos.map((photo, idx) => createPhotoCardHTML(photo, idx)).join("");
    bindCardEvents(favGrid, favPhotos);
  }

  function updateFavoriteBadges() {
    const count = Storage.getFavorites().length;
    document.querySelectorAll(".fav-badge").forEach((badge) => {
      badge.textContent = count;
    });
  }

  function handleToggleFavorite(photoId) {
    const { added } = Storage.toggleFavorite(photoId);
    updateFavoriteBadges();

    document.querySelectorAll(`.card-fav-btn[data-fav-id="${photoId}"]`).forEach((btn) => {
      btn.classList.toggle("active", added);
      btn.title = added ? "Hapus dari Favorit" : "Simpan ke Favorit";
    });

    if (state.view === "favorites") {
      renderFavoritesPage();
    }

    const photo = PHOTOS.find((p) => p.id === Number(photoId));
    const title = photo ? `"${photo.title}"` : "Foto";
    showToast(added ? `${title} ditambahkan ke Favorit.` : `${title} dihapus dari Favorit.`);
  }
  window.LensaKita.handleToggleFavorite = handleToggleFavorite;

  function setCategory(categoryName, shouldScroll) {
    const grid = document.getElementById("masonryGrid");
    if (grid) grid.classList.add("switching");

    state.category = categoryName;
    state.visibleCount = INITIAL_VISIBLE_COUNT;

    setTimeout(() => {
      renderCategories();
      renderGallery();
      if (grid) grid.classList.remove("switching");
    }, 140);

    if (shouldScroll) {
      const target = document.getElementById("exploreSection");
      if (target) target.scrollIntoView({ behavior: "smooth" });
    }
  }

  function syncSearchInputs(value) {
    state.search = value;
    state.visibleCount = INITIAL_VISIBLE_COUNT;

    const navInput = document.getElementById("navSearchInput");
    const heroInput = document.getElementById("heroSearchInput");
    const toolbarInput = document.getElementById("toolbarSearchInput");
    const clearBtn = document.getElementById("navClearSearch");

    if (navInput && navInput.value !== value) navInput.value = value;
    if (heroInput && heroInput.value !== value) heroInput.value = value;
    if (toolbarInput && toolbarInput.value !== value) toolbarInput.value = value;
    if (clearBtn) clearBtn.classList.toggle("visible", value.length > 0);

    if (state.view !== "home") {
      switchView("home");
    }
    renderGallery();
  }

  function resetFilters() {
    state.category = "All";
    state.sort = "featured";
    state.visibleCount = INITIAL_VISIBLE_COUNT;

    document.querySelectorAll(".sort-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.sort === "featured");
    });

    syncSearchInputs("");
    renderCategories();
    renderGallery();
    showToast("Filter galeri telah direset.");
  }

  function switchView(targetView, sectionId) {
    state.view = targetView;
    const homeMain = document.getElementById("homeMainContent");
    const favPage = document.getElementById("favoritesPageView");

    if (targetView === "favorites") {
      homeMain.style.display = "none";
      favPage.classList.add("active");
      renderFavoritesPage();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      favPage.classList.remove("active");
      homeMain.style.display = "block";
      renderGallery();

      if (sectionId) {
        const el = document.getElementById(sectionId);
        if (el) {
          setTimeout(() => el.scrollIntoView({ behavior: "smooth" }), 50);
        }
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }

    document.querySelectorAll("[data-nav-target]").forEach((link) => {
      const t = link.dataset.navTarget;
      const isMatch =
        (targetView === "favorites" && t === "favorites") ||
        (targetView === "home" && !sectionId && t === "home") ||
        (targetView === "home" && sectionId && link.dataset.section === sectionId);
      link.classList.toggle("active", Boolean(isMatch));
    });

    closeMobileDrawer();
  }

  function closeMobileDrawer() {
    const drawer = document.getElementById("mobileDrawer");
    if (drawer) drawer.classList.remove("open");
  }

  function renderAuthButton() {
    const user = Storage.getUser();
    const container = document.getElementById("authActionWrap");
    const mobileContainer = document.getElementById("mobileAuthWrap");
    if (!container) return;

    if (user) {
      const initial = (user.name || "U").charAt(0).toUpperCase();
      const html = `
        <button type="button" class="profile-pill" id="openProfileBtn" title="Lihat Profil">
          <span class="profile-avatar">${initial}</span>
          <span>${escapeHTML(user.name)}</span>
        </button>
      `;
      container.innerHTML = html;
      if (mobileContainer) mobileContainer.innerHTML = html;
    } else {
      const html = `
        <button type="button" class="btn-primary" id="openLoginBtn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
            <circle cx="12" cy="7" r="4"></circle>
          </svg>
          <span>Login</span>
        </button>
      `;
      container.innerHTML = html;
      if (mobileContainer) mobileContainer.innerHTML = html;
    }

    document.querySelectorAll("#openLoginBtn, #openProfileBtn").forEach((btn) => {
      btn.addEventListener("click", openAuthModal);
    });
  }

  function openAuthModal() {
    closeMobileDrawer();
    const modal = document.getElementById("authModal");
    const loginView = document.getElementById("loginFormView");
    const profileView = document.getElementById("profileInfoView");
    const user = Storage.getUser();

    if (user) {
      loginView.style.display = "none";
      profileView.style.display = "block";
      document.getElementById("profileDisplayName").textContent = user.name;
      document.getElementById("profileDisplayEmail").textContent = user.email;
      document.getElementById("profileFavStat").textContent = Storage.getFavorites().length;
    } else {
      loginView.style.display = "block";
      profileView.style.display = "none";
    }

    modal.classList.add("open");
  }

  function closeAuthModal() {
    document.getElementById("authModal").classList.remove("open");
  }

  function escapeHTML(str) {
    return str.replace(/[&<>"']/g, (m) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[m]));
  }

  function initEvents() {
    // Navbar & Footer Navigation
    document.querySelectorAll("[data-nav-target]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        const target = el.dataset.navTarget;
        const section = el.dataset.section || null;
        switchView(target, section);
      });
    });

    // Hamburger Menu
    const hamburgerBtn = document.getElementById("hamburgerBtn");
    const mobileDrawer = document.getElementById("mobileDrawer");
    if (hamburgerBtn && mobileDrawer) {
      hamburgerBtn.addEventListener("click", () => {
        mobileDrawer.classList.toggle("open");
      });
    }

    // Search Inputs
    ["navSearchInput", "heroSearchInput", "toolbarSearchInput"].forEach((id) => {
      const input = document.getElementById(id);
      if (input) {
        input.addEventListener("input", (e) => syncSearchInputs(e.target.value));
      }
    });

    const navClear = document.getElementById("navClearSearch");
    if (navClear) {
      navClear.addEventListener("click", () => syncSearchInputs(""));
    }

    const heroSearchForm = document.getElementById("heroSearchForm");
    if (heroSearchForm) {
      heroSearchForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const explore = document.getElementById("exploreSection");
        if (explore) explore.scrollIntoView({ behavior: "smooth" });
      });
    }

    // Hero Quick Tags
    document.querySelectorAll(".hero-tag-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        syncSearchInputs(btn.dataset.tag);
        const explore = document.getElementById("exploreSection");
        if (explore) explore.scrollIntoView({ behavior: "smooth" });
      });
    });

    // Sort Buttons
    document.querySelectorAll(".sort-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.sort = btn.dataset.sort;
        document.querySelectorAll(".sort-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderGallery();
      });
    });

    // Reset Filter Buttons
    document.querySelectorAll("[data-reset-filters]").forEach((btn) => {
      btn.addEventListener("click", resetFilters);
    });

    // Load More Button
    const loadMoreBtn = document.getElementById("loadMoreBtn");
    if (loadMoreBtn) {
      loadMoreBtn.addEventListener("click", () => {
        state.visibleCount += LOAD_MORE_STEP;
        renderGallery();
      });
    }

    // Auth Modal Events
    const authModal = document.getElementById("authModal");
    if (authModal) {
      authModal.addEventListener("click", (e) => {
        if (e.target === authModal) closeAuthModal();
      });
    }
    document.getElementById("closeAuthModalBtn").addEventListener("click", closeAuthModal);

    document.getElementById("loginForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("loginNameInput").value.trim();
      const email = document.getElementById("loginEmailInput").value.trim();
      if (!name || !email) return;

      Storage.saveUser({ name, email });
      renderAuthButton();
      closeAuthModal();
      showToast(`Selamat datang kembali, ${name}!`);
    });

    document.getElementById("logoutBtn").addEventListener("click", () => {
      Storage.clearUser();
      renderAuthButton();
      closeAuthModal();
      showToast("Anda telah keluar dari akun.");
    });

    // Scroll Effects & Back To Top
    const navbar = document.getElementById("mainNavbar");
    const backToTop = document.getElementById("backToTopBtn");

    window.addEventListener("scroll", () => {
      const y = window.scrollY;
      if (navbar) navbar.classList.toggle("scrolled", y > 16);
      if (backToTop) backToTop.classList.toggle("visible", y > 450);
    });

    if (backToTop) {
      backToTop.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderHeroFeatured();
    renderCategories();
    renderGallery();
    updateFavoriteBadges();
    renderAuthButton();
    Lightbox.init();
    initEvents();

    const yearEl = document.getElementById("currentYear");
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  });
})();
