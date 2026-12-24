/**
 * Aisha Furniture & Electronics - Main Application Controller
 * Dynamic rendering of showroom catalogue, tab filtering, search, and navigation.
 */

function initMainApp() {
  try {
    if (window.ShowroomEnquiry) {
      window.ShowroomEnquiry.init();
    }
  } catch (e) {
    console.error("Enquiry init error:", e);
  }

  try { initNavigation(); } catch (e) { console.error("Nav init error:", e); }
  try { initStickyHeader(); } catch (e) { console.error("Header init error:", e); }
  try { initShowroomGallery(); } catch (e) { console.error("Gallery init error:", e); }
  try { renderCategories(); } catch (e) { console.error("Categories init error:", e); }
  try { renderFeaturedProducts("all"); } catch (e) { console.error("Featured init error:", e); }
  try { setupFilterTabs(); } catch (e) { console.error("Filter tabs init error:", e); }
  try { renderNewArrivals(); } catch (e) { console.error("New arrivals init error:", e); }
  try { initSearchSystem(); } catch (e) { console.error("Search init error:", e); }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initMainApp);
} else {
  initMainApp();
}
setTimeout(initMainApp, 60);

/* --------------------------------------------------------------------------
   1. Navigation & Mobile Drawer
   -------------------------------------------------------------------------- */
function toggleAishaMobileNav(e) {
  if (e) {
    if (e.preventDefault) e.preventDefault();
    if (e.stopPropagation) e.stopPropagation();
  }
  const links = document.getElementById("navLinks");
  const backdrop = document.getElementById("navDrawerBackdrop");
  const toggle = document.getElementById("mobileNavToggle");
  if (!links) return;

  const isOpen = links.classList.contains("is-open");
  if (isOpen) {
    links.classList.remove("is-open");
    if (backdrop) backdrop.classList.remove("is-open");
    if (toggle) {
      toggle.setAttribute("aria-expanded", "false");
      toggle.classList.remove("is-active");
    }
    document.body.classList.remove("nav-menu-open");
    document.documentElement.classList.remove("nav-menu-open");
  } else {
    links.classList.add("is-open");
    if (backdrop) backdrop.classList.add("is-open");
    if (toggle) {
      toggle.setAttribute("aria-expanded", "true");
      toggle.classList.add("is-active");
    }
    document.body.classList.add("nav-menu-open");
    document.documentElement.classList.add("nav-menu-open");
  }
}

function closeAishaMobileNav(e) {
  if (e && e.target && e.target.classList && e.target.classList.contains("mobile-nav-toggle")) return;
  const links = document.getElementById("navLinks");
  const backdrop = document.getElementById("navDrawerBackdrop");
  const toggle = document.getElementById("mobileNavToggle");
  if (links) links.classList.remove("is-open");
  if (backdrop) backdrop.classList.remove("is-open");
  if (toggle) {
    toggle.setAttribute("aria-expanded", "false");
    toggle.classList.remove("is-active");
  }
  document.body.classList.remove("nav-menu-open");
  document.documentElement.classList.remove("nav-menu-open");
}

window.toggleAishaMobileNav = toggleAishaMobileNav;
window.closeAishaMobileNav = closeAishaMobileNav;

function initNavigation() {
  const toggleBtn = document.getElementById("mobileNavToggle");
  const navLinks = document.getElementById("navLinks");

  if (!toggleBtn || !navLinks) return;

  // 1. Ensure Dimming Backdrop exists
  let backdrop = document.getElementById("navDrawerBackdrop");
  if (!backdrop) {
    backdrop = document.createElement("div");
    backdrop.id = "navDrawerBackdrop";
    backdrop.className = "nav-drawer-backdrop";
    backdrop.onclick = closeAishaMobileNav;
    document.body.appendChild(backdrop);
  } else if (!backdrop.onclick) {
    backdrop.onclick = closeAishaMobileNav;
  }

  // 2. Ensure Branded Header with Close Button inside Drawer
  if (!navLinks.querySelector(".nav-drawer-header")) {
    const drawerHeader = document.createElement("li");
    drawerHeader.className = "nav-drawer-header";
    drawerHeader.innerHTML = `
      <div class="nav-drawer-brand">
        <img src="assets/images/aisha-logo-real.webp" alt="Aisha" class="nav-drawer-logo">
        <div class="nav-drawer-title-group">
          <span class="nav-drawer-title">AISHA FURNITURE</span>
          <span class="nav-drawer-subtitle">&amp; Electronics &bull; Indi Flagship</span>
        </div>
      </div>
      <button type="button" class="mobile-nav-close" id="mobileNavClose" aria-label="Close menu" onclick="window.closeAishaMobileNav && window.closeAishaMobileNav(event)">&times;</button>
    `;
    navLinks.insertBefore(drawerHeader, navLinks.firstChild);
  }

  const closeBtn = document.getElementById("mobileNavClose") || navLinks.querySelector(".mobile-nav-close");
  if (closeBtn && !closeBtn.onclick) {
    closeBtn.onclick = closeAishaMobileNav;
  }

  // Close when clicking any nav link
  navLinks.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", () => closeAishaMobileNav());
  });

  // Close on Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && navLinks.classList.contains("is-open")) {
      closeAishaMobileNav();
    }
  });

  // Auto-close on viewport resize to desktop
  window.addEventListener("resize", () => {
    if (window.innerWidth > 1140 && navLinks.classList.contains("is-open")) {
      closeAishaMobileNav();
    }
  });
}

/* --------------------------------------------------------------------------
   2. Sticky Header Behavior
   -------------------------------------------------------------------------- */
function initStickyHeader() {
  const header = document.getElementById("siteHeader");
  if (!header) return;

  window.addEventListener("scroll", () => {
    if (window.scrollY > 40) {
      header.classList.add("is-scrolled");
    } else {
      header.classList.remove("is-scrolled");
    }
  }, { passive: true });
}

/* --------------------------------------------------------------------------
   3. Render Category Showcases
   -------------------------------------------------------------------------- */
function renderCategories() {
  const furnitureGrid = document.getElementById("furnitureCategoryGrid");
  const electronicsGrid = document.getElementById("electronicsCategoryGrid");
  const cats = window.SHOWROOM_CATEGORIES || (typeof SHOWROOM_CATEGORIES !== "undefined" ? SHOWROOM_CATEGORIES : null);
  if (!cats) return;

  if (furnitureGrid && cats.furniture) {
    furnitureGrid.innerHTML = cats.furniture.map(cat => createCategoryCard(cat)).join("");
  }

  if (electronicsGrid && cats.electronics) {
    electronicsGrid.innerHTML = cats.electronics.map(cat => createCategoryCard(cat)).join("");
  }
}

function createCategoryCard(category) {
  return `
    <a href="${category.link}" class="category-card" aria-label="Explore ${category.title}">
      <img src="${category.image}" alt="${category.title}" class="category-bg" loading="lazy">
      <div class="category-overlay"></div>
      <div class="category-info">
        <span class="category-count">${category.count}</span>
        <h3 class="category-title">${category.title}</h3>
        <p class="category-sub">${category.subtitle}</p>
        <span class="category-arrow">
          Browse Showroom Suite
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <line x1="5" y1="12" x2="19" y2="12"></line>
            <polyline points="12 5 19 12 12 19"></polyline>
          </svg>
        </span>
      </div>
    </a>
  `;
}

/* --------------------------------------------------------------------------
   4. Render Featured Products & Filter Tabs
   -------------------------------------------------------------------------- */
function renderFeaturedProducts(categoryFilter = "all") {
  const grid = document.getElementById("featuredProductsGrid");
  if (!grid) return;

  const allProducts = window.MASTER_PRODUCTS || SHOWROOM_PRODUCTS || [];

  // HOMEPAGE CURATION: Strictly display only top signature flagship showroom highlights (max 6 items)
  // The complete showroom catalogue is explored on dedicated pages
  const furnitureItems = allProducts.filter(p => p.mainCategory === "furniture" || p.category === "furniture");
  const electronicsItems = allProducts.filter(p => p.mainCategory === "electronics" || p.category === "electronics");

  let filtered = [];
  if (categoryFilter === "furniture") {
    // 6 signature flagship furniture pieces across key collections
    filtered = furnitureItems.filter(p => p.isFeatured || p.isLuxury).slice(0, 6);
    if (filtered.length < 6) filtered = furnitureItems.slice(0, 6);
  } else if (categoryFilter === "electronics") {
    // 6 signature flagship electronics models
    filtered = electronicsItems.filter(p => p.isFeatured || p.isLuxury).slice(0, 6);
    if (filtered.length < 6) filtered = electronicsItems.slice(0, 6);
  } else {
    // "all": 4 premier furniture highlights + 2 flagship smart home appliances = 6 balanced showroom highlights
    const topFurniture = furnitureItems.filter(p => p.isFeatured || p.isLuxury).slice(0, 4);
    const topElectronics = electronicsItems.filter(p => p.isFeatured || p.isLuxury).slice(0, 2);
    filtered = [...topFurniture, ...topElectronics];
    if (filtered.length < 6) filtered = allProducts.slice(0, 6);
  }

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="catalog-empty-state" style="grid-column: 1 / -1; text-align: center; padding: 4rem 1.5rem; background-color: var(--color-bg-surface); border: 1px dashed var(--color-border); border-radius: var(--radius-lg);">
        <h3 style="font-family: var(--font-display); font-size: var(--text-xl); color: var(--color-text-primary); margin-bottom: 0.5rem;">
          No products added yet.
        </h3>
        <p style="font-size: var(--text-sm); color: var(--color-text-muted); max-width: 440px; margin: 0 auto; line-height: 1.6;">
          New showroom models coming soon.
        </p>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered.map(product => createProductCardHtml(product, { isNewArrivals: false })).join("");
}

function createProductCardHtml(product, options = {}) {
  // Determine if this card is being rendered within the New Arrivals section
  const isNewArrivalsSection = options.isNewArrivals === true ||
    (typeof window !== "undefined" && (
      (window.location && window.location.pathname && window.location.pathname.toLowerCase().includes("new-arrivals")) ||
      (document.body && document.body.dataset && document.body.dataset.page === "new-arrivals")
    ));
  const categoryLabel = (product.subCategory || product.categoryName || "Showroom Collection").toUpperCase();
  const isElectronics = product.mainCategory === "electronics";

  // Calculate live 20-Day New Arrival Lifecycle status ONLY when in New Arrivals section
  const arrivalStatus = (isNewArrivalsSection && typeof window.getNewArrivalStatus === "function")
    ? window.getNewArrivalStatus(product)
    : (isNewArrivalsSection && product.isNewArrival
        ? { isEligible: true, daysRemaining: 20 }
        : { isEligible: false, daysRemaining: 0 });

  // Build 2–3 concise, readable specifications
  const specs = [];

  // 1. Dimensions / Screen Display
  if (product.dimensions) {
    let cleanDims = product.dimensions
      .replace(/\s*\|\s*Seamless Titanium Edge/i, "")
      .replace(/\s*\|\s*Infinity One Ultra-Thin Frame/i, "")
      .replace(/\s*\|\s*Outdoor Unit Included/i, "");
    const label = isElectronics && cleanDims.toLowerCase().includes("screen") ? "Display" : "Dimensions";
    specs.push({ label, value: cleanDims });
  }

  // 2. Material / Key Feature
  if (product.material) {
    let cleanMat = product.material;
    if (cleanMat.length > 55) {
      cleanMat = cleanMat.substring(0, 52) + "...";
    }
    const label = isElectronics ? "Feature" : "Material";
    specs.push({ label, value: cleanMat });
  }

  // 3. Warranty (concise, only when relevant information is available)
  const warranty = (product.specifications && product.specifications["Warranty"]) || product.warranty;
  if (warranty && warranty !== "Brand Warranty" && warranty !== "N/A") {
    let cleanWarr = warranty
      .replace("Comprehensive ", "")
      .replace("Official ", "");
    specs.push({ label: "Warranty", value: cleanWarr });
  }

  const esc = typeof window.escapeHtml === "function"
    ? window.escapeHtml
    : (v => String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"));
  const safeImg = typeof window.safeImageUrl === "function"
    ? window.safeImageUrl(product.image)
    : (product.image || "assets/images/showroom/aisha-showroom-exterior.webp");
  const safeId = esc(product.id);
  const safeName = esc(product.name);
  const safeCatLabel = esc(categoryLabel);
  const safePrice = esc(product.price || "Price on Request");

  const specsHtml = specs.slice(0, 3).map(s => `
    <div class="card-spec-row">
      <span class="card-spec-label">${esc(s.label)}:</span>
      <span class="card-spec-value">${esc(s.value)}</span>
    </div>
  `).join("");

  return `
    <article class="product-card" data-id="${safeId}">
      <div class="card-media" onclick="ShowroomEnquiry.openQuickView(this.closest('article').dataset.id)" title="Quick View ${safeName}">
        <img src="${esc(safeImg)}" alt="${safeName}" class="card-product-img" loading="lazy" decoding="async" onerror="this.onerror=null; this.src='assets/images/showroom/aisha-showroom-exterior.webp';">

        <!-- Discreet Aisha Brand Logo on Side (Top-Left) -->
        <div class="card-brand-badge" style="position: absolute; top: 9px; left: 9px; display: inline-flex; align-items: center; gap: 5px; padding: 2px 8px 2px 3px; background: rgba(10, 12, 16, 0.92); border: 1px solid rgba(212, 175, 55, 0.7); border-radius: 999px; z-index: 5; pointer-events: none; width: auto; max-width: 90px; height: 24px; box-sizing: border-box;">
          <span class="brand-badge-logo" style="width: 18px; height: 18px; min-width: 18px; max-width: 18px; min-height: 18px; max-height: 18px; border-radius: 50%; background-image: url('assets/images/aisha-logo-real.webp'); background-size: cover; background-position: center; border: 1px solid #D4AF37; display: inline-block; flex-shrink: 0; box-sizing: border-box;"></span>
          <span class="brand-badge-text" style="font-size: 0.62rem; font-weight: 800; color: #FFF0B2; letter-spacing: 0.08em; text-transform: uppercase; line-height: 1;">AISHA</span>
        </div>

        <!-- 20-Day Showroom Lifecycle Countdown Badge (Top-Right) -->
        ${(isNewArrivalsSection && product.isNewArrival && arrivalStatus.isEligible) ? `
          <div class="card-countdown-badge" style="position: absolute; top: 9px; right: 9px; display: inline-flex; align-items: center; gap: 5px; padding: 3px 9px; background: rgba(12, 16, 20, 0.92); border: 1px solid rgba(37, 211, 102, 0.65); border-radius: 999px; z-index: 5; pointer-events: none; height: 24px; box-sizing: border-box;" title="Active New Arrival (20-Day Showroom Floor Spotlight)">
            <span class="countdown-pulse-dot" style="width: 6px; height: 6px; border-radius: 50%; background: #25D366; box-shadow: 0 0 6px #25D366; flex-shrink: 0;"></span>
            <span class="countdown-text" style="font-size: 0.62rem; font-weight: 700; color: #85F5B5; white-space: nowrap; line-height: 1;">${arrivalStatus.daysRemaining} Days Left</span>
          </div>
        ` : ''}
      </div>

      <div class="card-content">
        <div class="card-category-row">
          <div style="display: flex; align-items: center; gap: 6px; min-width: 0;">
            <span style="width: 15px; height: 15px; min-width: 15px; border-radius: 50%; background-image: url('assets/images/aisha-logo-real.webp'); background-size: cover; background-position: center; border: 1px solid #D4AF37; display: inline-block; flex-shrink: 0;"></span>
            <span class="card-category" style="margin-bottom: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${safeCatLabel}</span>
          </div>
          ${(isNewArrivalsSection && product.isNewArrival && arrivalStatus.isEligible) ? `
            <span class="card-verified-tag" title="Verified Showroom Floor Piece (20-Day Active Spotlight)">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span>Fresh 20D</span>
            </span>
          ` : `
            <span class="card-verified-tag" style="color: #6F5633; background: rgba(143,114,73,0.1); border-color: rgba(143,114,73,0.3);">
              <span>Floor Staged</span>
            </span>
          `}
        </div>

        <h3 class="card-title">
          <a href="javascript:void(0)" onclick="ShowroomEnquiry.openQuickView(this.closest('article').dataset.id)">${safeName}</a>
        </h3>

        <div class="card-specs">
          ${specsHtml}
        </div>

        <div class="card-footer">
          <div class="card-price">
            <span class="card-price-value">${safePrice}</span>
          </div>
          <button type="button" class="btn-whatsapp card-wa-btn" onclick="ShowroomEnquiry.openProductEnquiry(this.closest('article').dataset.id)" aria-label="Enquire on WhatsApp about ${safeName}">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981z"/>
            </svg>
            <span>Enquire on WhatsApp</span>
          </button>
        </div>
      </div>
    </article>
  `;
}
window.createProductCardHtml = createProductCardHtml;

function setupFilterTabs() {
  const tabs = document.querySelectorAll(".filter-tab");
  tabs.forEach(tab => {
    tab.addEventListener("click", function () {
      tabs.forEach(t => t.classList.remove("active"));
      this.classList.add("active");
      const category = this.getAttribute("data-category");
      renderFeaturedProducts(category);
    });
  });
}

/* --------------------------------------------------------------------------
   5. Render New Arrivals Carousel
   -------------------------------------------------------------------------- */
function renderNewArrivals() {
  const container = document.getElementById("newArrivalsGrid");
  if (!container) return;

  // If this is the homepage (has heroOpening or arrivalsPrevBtn carousel), show only top 8 spotlight arrivals
  const isHome = document.getElementById("heroOpening") !== null || document.getElementById("arrivalsPrevBtn") !== null;

  let newItems = (typeof window.getActiveNewArrivals === "function")
    ? window.getActiveNewArrivals("all")
    : (window.MASTER_PRODUCTS || []).filter(p => p.isNewArrival);

  if (isHome) {
    newItems = newItems.slice(0, 8);
  }
  container.innerHTML = newItems.map(product => createProductCardHtml(product, { isNewArrivals: true })).join("");

  // Setup Arrow buttons for horizontal scroll
  const prevBtn = document.getElementById("arrivalsPrevBtn");
  const nextBtn = document.getElementById("arrivalsNextBtn");

  if (prevBtn && nextBtn && !prevBtn._hasListener) {
    prevBtn._hasListener = true;
    prevBtn.addEventListener("click", () => {
      container.scrollBy({ left: -380, behavior: "smooth" });
    });
    nextBtn.addEventListener("click", () => {
      container.scrollBy({ left: 380, behavior: "smooth" });
    });
  }
}

/* --------------------------------------------------------------------------
   6. Search System Overlay
   -------------------------------------------------------------------------- */
function initSearchSystem() {
  const searchTriggers = document.querySelectorAll(".trigger-search-modal");
  const searchModal = document.getElementById("searchModal");
  const searchInput = document.getElementById("catalogSearchInput");
  const resultsTray = document.getElementById("searchResultsTray");

  if (!searchModal || !searchInput) return;

  function openSearch() {
    searchModal.classList.add("is-active");
    document.body.style.overflow = "hidden";
    setTimeout(() => searchInput.focus(), 100);
  }

  function closeSearch() {
    searchModal.classList.remove("is-active");
    document.body.style.overflow = "";
    searchInput.value = "";
    if (resultsTray) resultsTray.innerHTML = "";
  }

  searchTriggers.forEach(btn => {
    btn.addEventListener("click", openSearch);
  });

  // Shortcut key: Ctrl+K or '/'
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey && e.key === "k") || (e.key === "/" && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "TEXTAREA")) {
      e.preventDefault();
      openSearch();
    }
  });

  // Live filter query
  searchInput.addEventListener("input", (e) => {
    const q = e.target.value.trim().toLowerCase();
    if (!resultsTray) return;

    if (q.length < 2) {
      resultsTray.innerHTML = `<p style="padding: 1.5rem; text-align: center; color: var(--color-text-muted); font-size: var(--text-sm);">Type at least 2 characters to search showroom displays...</p>`;
      return;
    }

    const allItems = window.MASTER_PRODUCTS || SHOWROOM_PRODUCTS || [];
    const matches = allItems.filter(p =>
      p.name.toLowerCase().includes(q) ||
      (p.sku && p.sku.toLowerCase().includes(q)) ||
      (p.subCategory && p.subCategory.toLowerCase().includes(q)) ||
      (p.categoryName && p.categoryName.toLowerCase().includes(q)) ||
      (p.brand && p.brand.toLowerCase().includes(q)) ||
      (p.material && p.material.toLowerCase().includes(q))
    );

    if (matches.length === 0) {
      resultsTray.innerHTML = `
        <div style="padding: 1.5rem; text-align: center;">
          <p style="color: var(--color-text-secondary); font-size: var(--text-sm); margin-bottom: 0.5rem;">
            No direct floor models found matching "${e.target.value}".
          </p>
          <p style="font-size: var(--text-xs); color: var(--color-text-muted); margin-bottom: 1rem;">
            New furniture and electronics collections are coming soon. Contact our Indi showroom concierge via WhatsApp for live stock availability.
          </p>
          <a href="https://wa.me/919902403250?text=Hello%20Aisha%20Furniture,%20do%20you%20have%20${encodeURIComponent(e.target.value)}%20available%20at%20your%20Indi%20showroom?" target="_blank" rel="noopener" class="btn btn-whatsapp btn-sm">
            Enquire on WhatsApp for "${e.target.value}"
          </a>
        </div>
      `;
      return;
    }

    resultsTray.innerHTML = matches.map(item => `
      <div class="search-item" onclick="ShowroomEnquiry.openQuickView('${item.id}'); document.getElementById('searchModal').classList.remove('is-active'); document.body.style.overflow='';">
        <img src="${item.image}" alt="${item.name}" class="search-item-img" onerror="this.onerror=null; this.src='assets/images/showroom/aisha-showroom-exterior.webp';">
        <div class="search-item-info">
          <span class="search-item-title">${item.name}</span>
          <span class="search-item-meta">${item.subCategory || item.categoryName} • SKU: ${item.sku} • ${item.availability || 'Available on Display'}</span>
        </div>
      </div>
    `).join("");
  });
}

// Export functions for secondary pages
window.createProductCardHtml = createProductCardHtml;

/* ==========================================================================
   SHOWROOM PHOTOGRAPHY GALLERY & LIGHTBOX CONTROLLER
   Inside Aisha Furniture – Our Showroom
   Cleared for fresh real showroom and product uploads
   ========================================================================== */
const SHOWROOM_PHOTOS = [];

function initShowroomGallery() {
  const grid = document.getElementById("showroomGalleryGrid");
  const filterBtns = document.querySelectorAll(".showroom-filter-btn");
  const viewAllBtn = document.getElementById("viewAllShowroomPhotosBtn");
  const lightbox = document.getElementById("showroomLightbox");
  if (!grid || !lightbox) return;

  let currentCategory = "all";
  let isFullViewExpanded = false;
  let activePhotosList = [...SHOWROOM_PHOTOS];
  let currentLightboxIdx = 0;

  // 1. Render Gallery Cards
  function renderGallery() {
    let filtered = SHOWROOM_PHOTOS;
    if (currentCategory !== "all") {
      filtered = SHOWROOM_PHOTOS.filter(p => p.category === currentCategory);
    }

    // In 'all' view when not expanded, show curated top highlight selection
    let displayList = filtered;
    if (currentCategory === "all" && !isFullViewExpanded) {
      displayList = filtered.filter(p => p.curated);
    }

    activePhotosList = filtered; // Keep all matching category photos available in lightbox

    grid.innerHTML = displayList.map(photo => {
      const isGrand = photo.isGrandHero;
      const cardClass = isGrand ? "showroom-card showroom-card-featured" : "showroom-card";
      const badgeText = isGrand ? "Flagship Showcase" : photo.categoryLabel;
      const loadingAttr = (isGrand || photo.id === 25 || photo.id === 29) ? "eager" : "lazy";

      return `
        <div class="${cardClass}" data-photo-id="${photo.id}" data-category="${photo.category}" onclick="openShowroomLightboxById(${photo.id})">
          <div class="showroom-card-img-wrap">
            <img src="${photo.src}" alt="${photo.title}" class="showroom-card-img" loading="${loadingAttr}">
            <div class="showroom-card-overlay">
              <div class="showroom-card-badge">
                <span class="badge-dot"></span> ${badgeText}
              </div>
              <div class="showroom-card-content">
                <span class="showroom-card-cat">${photo.categoryLabel}</span>
                <h3 class="showroom-card-title">${photo.title}</h3>
                <p class="showroom-card-desc">${photo.desc}</p>
                <button type="button" class="showroom-card-expand-btn" aria-label="Enlarge photo">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                    <polyline points="15 3 21 3 21 9"></polyline>
                    <polyline points="9 21 3 21 3 15"></polyline>
                    <line x1="21" y1="3" x2="14" y2="10"></line>
                    <line x1="3" y1="21" x2="10" y2="14"></line>
                  </svg>
                  <span>Click to Enlarge</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join("");
  }

  // 2. Filter Button Clicks
  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      filterBtns.forEach(b => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");

      currentCategory = btn.getAttribute("data-filter") || "all";
      renderGallery();
    });
  });

  // 3. View All 38 Photos Toggle Button
  if (viewAllBtn) {
    viewAllBtn.addEventListener("click", () => {
      isFullViewExpanded = !isFullViewExpanded;
      if (isFullViewExpanded) {
        currentCategory = "all";
        filterBtns.forEach(b => {
          b.classList.toggle("active", b.getAttribute("data-filter") === "all");
        });
        viewAllBtn.innerHTML = `
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <polyline points="18 15 12 9 6 15"></polyline>
          </svg>
          <span>Show Curated Highlights</span>
          <span class="btn-badge-count">9 Views</span>
        `;
      } else {
        viewAllBtn.innerHTML = `
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
            <circle cx="8.5" cy="8.5" r="1.5"></circle>
            <polyline points="21 15 16 10 5 21"></polyline>
          </svg>
          <span>Explore All 38 Showroom Photographs</span>
          <span class="btn-badge-count">38</span>
        `;
      }
      renderGallery();
    });
  }

  // 4. Lightbox Elements & Logic
  const lightboxImg = document.getElementById("lightboxMainImage");
  const lightboxCategoryBadge = document.getElementById("lightboxCategoryBadge");
  const lightboxCurrentNum = document.getElementById("lightboxCurrentNum");
  const lightboxTotalNum = document.getElementById("lightboxTotalNum");
  const lightboxCaptionTitle = document.getElementById("lightboxCaptionTitle");
  const lightboxCaptionDesc = document.getElementById("lightboxCaptionDesc");
  const lightboxEnquireBtn = document.getElementById("lightboxEnquireBtn");
  const lightboxFilmstrip = document.getElementById("lightboxFilmstrip");
  const lightboxCloseBtn = document.getElementById("lightboxCloseBtn");
  const lightboxBackdrop = document.getElementById("showroomLightboxBackdrop");
  const lightboxPrevBtn = document.getElementById("lightboxPrevBtn");
  const lightboxNextBtn = document.getElementById("lightboxNextBtn");
  const lightboxFullscreenBtn = document.getElementById("lightboxFullscreenBtn");

  function openLightbox(index) {
    if (index < 0 || index >= activePhotosList.length) return;
    currentLightboxIdx = index;
    lightbox.style.display = "flex";
    // Trigger transition
    requestAnimationFrame(() => {
      lightbox.classList.add("is-active");
    });
    document.body.style.overflow = "hidden";
    updateLightboxContent();
    renderFilmstrip();
  }

  function closeLightbox() {
    lightbox.classList.remove("is-active");
    setTimeout(() => {
      lightbox.style.display = "none";
      document.body.style.overflow = "";
    }, 280);
  }

  function updateLightboxContent() {
    const photo = activePhotosList[currentLightboxIdx];
    if (!photo) return;

    if (lightboxImg) {
      lightboxImg.classList.add("is-switching");
      setTimeout(() => {
        lightboxImg.src = photo.src;
        lightboxImg.alt = photo.title;
        lightboxImg.onload = () => {
          lightboxImg.classList.remove("is-switching");
        };
      }, 100);
    }

    if (lightboxCategoryBadge) lightboxCategoryBadge.textContent = photo.categoryLabel;
    if (lightboxCurrentNum) lightboxCurrentNum.textContent = String(currentLightboxIdx + 1).padStart(2, "0");
    if (lightboxTotalNum) lightboxTotalNum.textContent = String(activePhotosList.length).padStart(2, "0");
    if (lightboxCaptionTitle) lightboxCaptionTitle.textContent = photo.title;
    if (lightboxCaptionDesc) lightboxCaptionDesc.textContent = photo.desc;

    if (lightboxEnquireBtn) {
      const waText = encodeURIComponent(`Hello Aisha Furniture, I am inquiring about this showroom display: "${photo.title}" (Showroom Photo #${photo.id}). Is this available on display at your Indi showroom?`);
      lightboxEnquireBtn.href = `https://wa.me/919902403250?text=${waText}`;
    }

    // Highlight filmstrip active thumbnail
    if (lightboxFilmstrip) {
      const thumbs = lightboxFilmstrip.querySelectorAll(".lightbox-thumb");
      thumbs.forEach((th, i) => {
        th.classList.toggle("is-active", i === currentLightboxIdx);
        if (i === currentLightboxIdx) {
          th.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
        }
      });
    }
  }

  function renderFilmstrip() {
    if (!lightboxFilmstrip) return;
    lightboxFilmstrip.innerHTML = activePhotosList.map((p, idx) => `
      <div class="lightbox-thumb ${idx === currentLightboxIdx ? 'is-active' : ''}" onclick="jumpToLightboxIndex(${idx})" title="${p.title}">
        <img src="${p.src}" alt="${p.title}" loading="lazy">
      </div>
    `).join("");
  }

  function nextPhoto() {
    currentLightboxIdx = (currentLightboxIdx + 1) % activePhotosList.length;
    updateLightboxContent();
  }

  function prevPhoto() {
    currentLightboxIdx = (currentLightboxIdx - 1 + activePhotosList.length) % activePhotosList.length;
    updateLightboxContent();
  }

  // Global jumper helper
  window.openShowroomLightboxById = function(photoId) {
    const idx = activePhotosList.findIndex(p => p.id === photoId);
    if (idx !== -1) {
      openLightbox(idx);
    } else {
      // Find in master list
      const masterIdx = SHOWROOM_PHOTOS.findIndex(p => p.id === photoId);
      if (masterIdx !== -1) {
        activePhotosList = [...SHOWROOM_PHOTOS];
        openLightbox(masterIdx);
      }
    }
  };

  window.jumpToLightboxIndex = function(idx) {
    currentLightboxIdx = idx;
    updateLightboxContent();
  };

  // Lightbox event listeners
  if (lightboxCloseBtn) lightboxCloseBtn.addEventListener("click", closeLightbox);
  if (lightboxBackdrop) lightboxBackdrop.addEventListener("click", closeLightbox);
  if (lightboxNextBtn) lightboxNextBtn.addEventListener("click", nextPhoto);
  if (lightboxPrevBtn) lightboxPrevBtn.addEventListener("click", prevPhoto);

  // Fullscreen button
  if (lightboxFullscreenBtn) {
    lightboxFullscreenBtn.addEventListener("click", () => {
      if (!document.fullscreenElement) {
        lightbox.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    });
  }

  // Keyboard navigation
  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("is-active")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowRight") nextPhoto();
    if (e.key === "ArrowLeft") prevPhoto();
  });

  // Touch Swipe for Mobile
  let touchStartX = 0;
  let touchEndX = 0;
  const stage = lightbox.querySelector(".showroom-lightbox-stage");
  if (stage) {
    stage.addEventListener("touchstart", (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    stage.addEventListener("touchend", (e) => {
      touchEndX = e.changedTouches[0].screenX;
      const diff = touchEndX - touchStartX;
      if (Math.abs(diff) > 45) {
        if (diff < 0) {
          nextPhoto(); // swiped left
        } else {
          prevPhoto(); // swiped right
        }
      }
    }, { passive: true });
  }

  // Initial render
  renderGallery();
}

window.SHOWROOM_PHOTOS = SHOWROOM_PHOTOS;


