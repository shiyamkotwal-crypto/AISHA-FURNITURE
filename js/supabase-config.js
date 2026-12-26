/**
 * Aisha Furniture & Electronics - Supabase Client & Shared Helpers
 * Loads live showroom products from Supabase PostgreSQL & Storage (JS v2 CDN).
 *
 * Table: products
 *   Columns: id, title, section ('furniture' | 'electronics'), category,
 *            dimensions, material, warranty, price, image_url, created_at
 * Storage Bucket: product images (public read, authenticated write)
 */

(function () {
  const SUPABASE_URL = "https://pyqzjbaaymbtkqlyasdb.supabase.co";
  const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB5cXpqYmFheW1idGtxbHlhc2RiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgwODg0NjQsImV4cCI6MjExMzY2NDQ2NH0.I9KpHTgjGlZyl6uPcvYfidb2ohUZ0Xs3oteLTKDq3kA";
  const PRODUCTS_TABLE = "products";
  const SITE_SETTINGS_TABLE = "site_settings";
  const STORAGE_BUCKET = "product images";
  const WHATSAPP_NUMBER = "919902403250";
  const FALLBACK_IMAGE = "assets/images/showroom/aisha-showroom-exterior.webp";
  const VALID_STATUSES = ["In Stock", "New Arrival", "Sold Out"];

  const SUPABASE_CONFIG = {
    url: SUPABASE_URL,
    anonKey: SUPABASE_ANON_KEY,
    table: PRODUCTS_TABLE,
    settingsTable: SITE_SETTINGS_TABLE,
    bucket: STORAGE_BUCKET,
    whatsappNumber: WHATSAPP_NUMBER,
    validStatuses: VALID_STATUSES,
    fallbackImage: FALLBACK_IMAGE
  };

  let supabaseClient = null;
  if (window.supabase && typeof window.supabase.createClient === "function") {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  } else {
    console.warn("[Aisha Supabase] Supabase JS v2 CDN client not loaded.");
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeImageUrl(url) {
    const raw = String(url || "").trim();
    if (!raw) return FALLBACK_IMAGE;
    if (/^https?:\/\//i.test(raw) || raw.startsWith("assets/")) return raw;
    return FALLBACK_IMAGE;
  }

  function normalizeStatus(status) {
    const s = String(status || "").trim().toLowerCase();
    if (s === "new arrival" || s === "new") return "New Arrival";
    if (s === "sold out" || s === "sold") return "Sold Out";
    return "In Stock";
  }

  function slugifyCategory(name) {
    return String(name || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "general";
  }

  function buildProductWhatsAppLink(product) {
    const title = String((product && (product.title || product.name)) || "Showroom Product").trim();
    const category = String((product && (product.categoryName || product.category || product.subCategory)) || "General").trim();
    const price = String((product && product.price) || "").trim() || "Price on Request";
    const message = `Hello Aisha Furniture & Electronics, I would like to ask the price and availability for:\n• Product: ${title}\n• Category: ${category}\n• Listed Price: ${price}`;
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  function mapSupabaseProduct(row) {
    const id = String(row.id);
    const title = String(row.title || "Showroom Model").trim();
    const section = String(row.section || "furniture").trim().toLowerCase() === "electronics"
      ? "electronics"
      : "furniture";
    const categoryName = String(row.category || "General").trim() || "General";
    const categorySlug = slugifyCategory(categoryName);
    const price = String(row.price || "").trim() || "Price on Request";
    const dimensions = String(row.dimensions || "").trim();
    const material = String(row.material || "").trim();
    const warranty = String(row.warranty || "").trim();
    const status = normalizeStatus(row.status);
    const image = safeImageUrl(row.image_url);
    const shortId = id.length > 8 ? id.slice(0, 8).toUpperCase() : id.toUpperCase();

    return {
      id,
      name: title,
      title,
      sku: `AF-${shortId}`,
      mainCategory: section,
      section,
      category: section,
      categorySlug,
      categoryName,
      subCategory: categoryName,
      image,
      image_url: image,
      dimensions,
      material,
      warranty,
      price,
      priceStatus: price,
      status,
      availability: status,
      shortDescription: [material, dimensions].filter(Boolean).join(" • ") || `${categoryName} display at Aisha Showroom, Indi.`,
      fullDescription: [
        material ? `Material / Build: ${material}.` : "",
        dimensions ? `Dimensions: ${dimensions}.` : "",
        warranty ? `Warranty: ${warranty}.` : ""
      ].filter(Boolean).join(" ") || `Available at Aisha Furniture & Electronics, Railway Station Road, Indi.`,
      specifications: warranty ? { Warranty: warranty } : {},
      sharedCategories: [],
      isNewArrival: status === "New Arrival",
      isLuxury: false,
      isFeatured: false,
      created_at: row.created_at || null
    };
  }

  function mergeIntoGlobalCatalog(mappedItems, section) {
    const existing = Array.isArray(window.MASTER_PRODUCTS) ? window.MASTER_PRODUCTS : [];
    const kept = section
      ? existing.filter(p => String(p.mainCategory || p.section || "").toLowerCase() !== section)
      : [];
    const merged = [...mappedItems, ...kept];
    window.MASTER_PRODUCTS = merged;
    window.SHOWROOM_PRODUCTS = merged;
    return mappedItems;
  }

  async function fetchShowroomProducts(section) {
    if (!supabaseClient) {
      throw new Error("Supabase client is not initialized.");
    }

    let query = supabaseClient
      .from(PRODUCTS_TABLE)
      .select("id, title, section, category, dimensions, material, warranty, price, status, image_url, created_at")
      .order("created_at", { ascending: false });

    if (section === "furniture" || section === "electronics") {
      query = query.eq("section", section);
    }

    let { data, error } = await query;

    // Graceful fallback if `status` column hasn't been added to Postgres yet
    if (error && /status/i.test(String(error.message || ""))) {
      let fallbackQuery = supabaseClient
        .from(PRODUCTS_TABLE)
        .select("id, title, section, category, dimensions, material, warranty, price, image_url, created_at")
        .order("created_at", { ascending: false });
      if (section === "furniture" || section === "electronics") {
        fallbackQuery = fallbackQuery.eq("section", section);
      }
      const fbRes = await fallbackQuery;
      data = fbRes.data;
      error = fbRes.error;
    }

    if (error) throw error;

    const mapped = (Array.isArray(data) ? data : []).map(mapSupabaseProduct);
    return mergeIntoGlobalCatalog(mapped, section);
  }

  async function fetchSiteSettings() {
    if (!supabaseClient) return null;
    try {
      const { data, error } = await supabaseClient
        .from(SITE_SETTINGS_TABLE)
        .select("id, banner_enabled, banner_text")
        .eq("id", 1)
        .maybeSingle();
      if (error || !data) return null;
      return {
        id: 1,
        banner_enabled: Boolean(data.banner_enabled),
        banner_text: String(data.banner_text || "").trim()
      };
    } catch (_) {
      return null;
    }
  }

  async function initFestivalOfferBanner() {
    if (typeof document === "undefined") return;
    if (document.getElementById("aishaFestivalBanner")) return;
    const settings = await fetchSiteSettings();
    if (!settings || !settings.banner_enabled || !settings.banner_text) return;

    const dismissKey = `aisha_banner_dismissed_${settings.banner_text}`;
    try {
      if (window.sessionStorage && window.sessionStorage.getItem(dismissKey) === "1") return;
    } catch (_) {}

    const banner = document.createElement("div");
    banner.id = "aishaFestivalBanner";
    banner.className = "festival-offer-banner";
    banner.setAttribute("role", "region");
    banner.setAttribute("aria-label", "Festival Offer Announcement");
    banner.innerHTML = `
      <div class="festival-offer-inner">
        <span class="festival-offer-dot" aria-hidden="true"></span>
        <span class="festival-offer-text">${escapeHtml(settings.banner_text)}</span>
        <button type="button" class="festival-offer-close" aria-label="Dismiss offer banner">&times;</button>
      </div>
    `;

    const closeBtn = banner.querySelector(".festival-offer-close");
    if (closeBtn) {
      closeBtn.addEventListener("click", () => {
        banner.remove();
        try {
          if (window.sessionStorage) window.sessionStorage.setItem(dismissKey, "1");
        } catch (_) {}
      });
    }

    document.body.insertBefore(banner, document.body.firstChild);
  }

  function extractStoragePathFromPublicUrl(publicUrl) {
    if (!publicUrl) return null;
    try {
      const marker = `/storage/v1/object/public/${encodeURIComponent(STORAGE_BUCKET)}/`;
      const altMarker = `/storage/v1/object/public/${STORAGE_BUCKET}/`;
      const idx = publicUrl.indexOf(marker);
      if (idx !== -1) return decodeURIComponent(publicUrl.slice(idx + marker.length).split("?")[0]);
      const altIdx = publicUrl.indexOf(altMarker);
      if (altIdx !== -1) return decodeURIComponent(publicUrl.slice(altIdx + altMarker.length).split("?")[0]);
      return null;
    } catch (_) {
      return null;
    }
  }

  window.SUPABASE_CONFIG = SUPABASE_CONFIG;
  window.supabaseClient = supabaseClient;
  window.escapeHtml = escapeHtml;
  window.safeImageUrl = safeImageUrl;
  window.normalizeStatus = normalizeStatus;
  window.slugifyCategory = slugifyCategory;
  window.buildProductWhatsAppLink = buildProductWhatsAppLink;
  window.mapSupabaseProduct = mapSupabaseProduct;
  window.fetchShowroomProducts = fetchShowroomProducts;
  window.fetchSiteSettings = fetchSiteSettings;
  window.initFestivalOfferBanner = initFestivalOfferBanner;
  window.extractStoragePathFromPublicUrl = extractStoragePathFromPublicUrl;

  // Automatically check & render Festival Offer Banner on storefront pages
  if (typeof document !== "undefined" && !/admin\.html$/i.test(window.location ? window.location.pathname : "")) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initFestivalOfferBanner);
    } else {
      initFestivalOfferBanner();
    }
  }
})();
